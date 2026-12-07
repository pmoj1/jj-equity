"use client";
import {useEffect,useMemo,useRef,useState} from 'react';
import {Map as MapLibreMap,NavigationControl,setWorkerUrl,type Map as MapType,type GeoJSONSource,type ExpressionSpecification} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {FeatureCollection,Feature} from 'geojson';
import geography from '../../lib/intelligence-geography.json';
import {useTerminal} from '../../store/terminal';
import {useIntel,type Risks,type Quake,type Choke,centres,countryName,dateTime} from './data';
import Icon from '../Icon';
const definitions=[{id:'risk',label:'Country risk',color:'#ff677d',reference:false},{id:'earthquakes',label:'Earthquakes',color:'#ffbd69',reference:false},{id:'shipping',label:'Chokepoints',color:'#b899ff',reference:false},{id:'vessels',label:'AIS density',color:'#4fc8ff',reference:false},{id:'conflicts',label:'Conflict regions',color:'#ff815d',reference:true},{id:'ports',label:'Ports',color:'#55ddc3',reference:true},{id:'pipelines',label:'Pipelines',color:'#d3cb72',reference:true}];
const regionViews:Record<string,{center:[number,number];zoom:number}>={World:{center:[18,20],zoom:1.35},Africa:{center:[22,2],zoom:2.5},Europe:{center:[20,49],zoom:3},'Middle East':{center:[47,28],zoom:3.3},Asia:{center:[112,25],zoom:2.3},Americas:{center:[-89,18],zoom:1.9}};
type VesselData={snapshot?:{snapshotAt:number;densityZones:Array<{id:string;name:string;location:{latitude:number;longitude:number};intensity:number;note?:string}>}};
const point=(id:string,name:string,lon:number,lat:number,kind:string,detail='',country='',weight=1):Feature=>({type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties:{id,name,kind,detail,country,weight}});
const grid:FeatureCollection={type:'FeatureCollection',features:[...Array.from({length:11},(_,i)=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:[[i*30-150,-75],[i*30-150,75]]}})),...Array.from({length:9},(_,i)=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:[[-180,i*15-60],[180,i*15-60]]}}))] as Feature[]};
export default function GlobalMap(){
 const el=useRef<HTMLDivElement>(null),map=useRef<MapType|null>(null);const [ready,setReady]=useState(false),[error,setError]=useState(''),[globe,setGlobe]=useState(false),[region,setRegion]=useState('World'),[showLayers,setShowLayers]=useState(true),[cursor,setCursor]=useState('18.00° E / 20.00° N');
 const [layers,setLayers]=useState<Record<string,boolean>>({risk:true,earthquakes:true,shipping:true,conflicts:true,ports:false,pipelines:false,vessels:false});
 const risk=useIntel<Risks>('risk',180000),quakes=useIntel<{earthquakes:Quake[]}>('earthquakes'),shipping=useIntel<{chokepoints:Choke[]}>('shipping',300000),vessels=useIntel<VesselData>('maritime',300000);
 const focus=useTerminal(s=>s.intelFocus),setFocus=useTerminal(s=>s.setIntelFocus);
 const data=useMemo<Record<string,Feature[]>>(()=>({
 risk:(risk.data?.data.ciiScores||[]).filter(r=>centres[r.region]).map(r=>point(r.region,countryName(r.region),...centres[r.region],'risk',`Country-centre marker · composite risk ${r.combinedScore}/100 · ${r.trend} · assessed ${dateTime(r.computedAt)}. Not an event location.`,r.region,r.combinedScore)),
 earthquakes:(quakes.data?.data.earthquakes||[]).map(q=>point(q.id,`M${q.magnitude} · ${q.place}`,q.location.longitude,q.location.latitude,'earthquakes',`${dateTime(q.occurredAt)} · depth ${q.depthKm} km · ${q.source}`, '',q.magnitude)),
 shipping:(shipping.data?.data.chokepoints||[]).map(c=>point(c.id,c.name,c.lon,c.lat,'shipping',`Disruption index ${c.disruptionScore}/100 · ${c.description}`,'',c.disruptionScore)),
 vessels:(vessels.data?.data.snapshot?.densityZones||[]).slice(0,150).map(v=>point(v.id,v.name,v.location.longitude,v.location.latitude,'vessels',`AIS density zone, not an individual ship · snapshot ${dateTime(vessels.data?.data.snapshot?.snapshotAt)} · relative intensity ${v.intensity.toFixed(2)} · ${v.note||''}`)),
 conflicts:geography.conflicts.map(c=>point(c.id,c.name,c.center[0],c.center[1],'conflicts',`REFERENCE REGION · ${c.description||''}`)),
 ports:geography.ports.map(p=>point(p.id,p.name,p.lon,p.lat,'ports',`REFERENCE PORT · ${p.type} · ${p.note}`)),
 pipelines:geography.pipelines.map(p=>({type:'Feature',geometry:{type:'LineString',coordinates:p.points},properties:{id:p.id,name:p.name,kind:'pipelines',detail:`REFERENCE INFRASTRUCTURE · ${p.type} · ${p.status}`}} as Feature))
 }),[risk.data,quakes.data,shipping.data,vessels.data]);
 const allPoints=useMemo<FeatureCollection>(()=>({type:'FeatureCollection',features:definitions.filter(d=>d.id!=='pipelines'&&layers[d.id]).flatMap(d=>data[d.id])}),[data,layers]);
 useEffect(()=>{if(!el.current)return;let m:MapType|undefined;let observer:ResizeObserver|undefined;let disposed=false;try{
 setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
 m=new MapLibreMap({container:el.current,style:'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',center:[18,20],zoom:1.35,minZoom:1,attributionControl:{compact:true},renderWorldCopies:false});map.current=m;m.addControl(new NavigationControl({showCompass:false}),'bottom-right');
 m.on('load',()=>{if(disposed||!m)return;m.addSource('jj-grid',{type:'geojson',data:grid});m.addLayer({id:'jj-grid',type:'line',source:'jj-grid',paint:{'line-color':'#72b5c6','line-opacity':.12,'line-width':.6}});setReady(true);setError('');});
 let fallback=false;m.on('error',()=>{if(!m||disposed)return;if(!m.isStyleLoaded()&&!fallback){fallback=true;m.setStyle('https://tiles.openfreemap.org/styles/dark');}else if(!m.isStyleLoaded())setError('Basemap unavailable. Source feeds remain available.');});
 m.on('click',async e=>{if(!m)return;const ids=['jj-clusters','jj-events','jj-pipelines'].filter(id=>m!.getLayer(id));if(!ids.length)return;const f=m.queryRenderedFeatures(e.point,{layers:ids})[0];if(!f?.properties)return;const p=f.properties;
 if(p.cluster&&f.geometry.type==='Point'){const zoom=await (m.getSource('jj-events') as GeoJSONSource).getClusterExpansionZoom(Number(p.cluster_id));if(!disposed)m.easeTo({center:f.geometry.coordinates as [number,number],zoom,duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:500});return;}
 const coords=f.geometry.type==='Point'?f.geometry.coordinates:[e.lngLat.lng,e.lngLat.lat];setFocus({name:p.name,lat:coords[1],lon:coords[0],country:p.country||undefined,detail:p.detail,keywords:[p.name]});});
 let last=0;m.on('mousemove',e=>{if(Date.now()-last<150)return;last=Date.now();setCursor(`${Math.abs(e.lngLat.lng).toFixed(2)}° ${e.lngLat.lng<0?'W':'E'} / ${Math.abs(e.lngLat.lat).toFixed(2)}° ${e.lngLat.lat<0?'S':'N'}`);if(!m)return;const ids=['jj-clusters','jj-events','jj-pipelines'].filter(id=>m!.getLayer(id));m.getCanvas().style.cursor=ids.length&&m.queryRenderedFeatures(e.point,{layers:ids}).length?'pointer':'';});
 observer=new ResizeObserver(()=>m?.resize());observer.observe(el.current);
 }catch{setError('Interactive map unavailable on this device. Source feeds remain available.');}
 return()=>{disposed=true;observer?.disconnect();m?.remove();map.current=null;};},[setFocus]);
 useEffect(()=>{const m=map.current;if(!ready||!m?.isStyleLoaded())return;
 const existing=m.getSource('jj-events') as GeoJSONSource|undefined;
 if(existing)existing.setData(allPoints);else{
 m.addSource('jj-events',{type:'geojson',data:allPoints,cluster:true,clusterMaxZoom:4,clusterRadius:34});
 const color:ExpressionSpecification=['match',['get','kind'],'risk','#ff677d','earthquakes','#ffbd69','shipping','#b899ff','vessels','#4fc8ff','conflicts','#ff815d','ports','#55ddc3','#77b8ff'];
 m.addLayer({id:'jj-clusters',type:'circle',source:'jj-events',filter:['has','point_count'],paint:{'circle-color':'#153c4b','circle-stroke-color':'#72d2e3','circle-stroke-width':1.5,'circle-radius':['step',['get','point_count'],14,15,18,50,23],'circle-opacity':.95}});
 m.addLayer({id:'jj-cluster-labels',type:'symbol',source:'jj-events',filter:['has','point_count'],layout:{'text-field':['get','point_count_abbreviated'],'text-size':11},paint:{'text-color':'#e6faff'}});
 m.addLayer({id:'jj-event-halos',type:'circle',source:'jj-events',filter:['!',['has','point_count']],paint:{'circle-color':color,'circle-radius':11,'circle-opacity':.13}});
 m.addLayer({id:'jj-events',type:'circle',source:'jj-events',filter:['!',['has','point_count']],paint:{'circle-color':color,'circle-radius':['match',['get','kind'],'ports',3.5,'risk',6,'earthquakes',['interpolate',['linear'],['get','weight'],0,3,7,8],5],'circle-stroke-color':'#07111b','circle-stroke-width':1.3,'circle-opacity':.95}});
 }
 const lines:FeatureCollection={type:'FeatureCollection',features:layers.pipelines?data.pipelines:[]};const lineSource=m.getSource('jj-pipelines') as GeoJSONSource|undefined;if(lineSource)lineSource.setData(lines);else{m.addSource('jj-pipelines',{type:'geojson',data:lines});m.addLayer({id:'jj-pipelines',type:'line',source:'jj-pipelines',paint:{'line-color':'#d3cb72','line-width':2,'line-opacity':.75,'line-dasharray':[3,2]}});}
 },[allPoints,data,layers,ready]);
 useEffect(()=>{if(ready&&map.current&&focus?.lat!==undefined&&focus.lon!==undefined)map.current.flyTo({center:[focus.lon,focus.lat],zoom:Math.max(map.current.getZoom(),3.8),duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:700});},[focus,ready]);
 const snapshots=[risk.data?.fetchedAt,quakes.data?.fetchedAt,shipping.data?.fetchedAt,vessels.data?.fetchedAt].filter((n):n is number=>Boolean(n));
 const failed=[risk,quakes,shipping,vessels].filter(q=>q.error).length;
 return <div className="intel-map situation-map"><div ref={el} className="intel-map-canvas" aria-label="Interactive global situation map with clustered observations"/>
 <div className="situation-regions" aria-label="Map regions">{Object.keys(regionViews).map(name=><button key={name} aria-pressed={region===name} onClick={()=>{setRegion(name);setFocus(null);map.current?.flyTo({...regionViews[name],duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:700});}}>{name}</button>)}</div>
 <div className="map-mode-controls"><button onClick={()=>setShowLayers(!showLayers)} aria-expanded={showLayers}><Icon name="sliders" size={14}/>Layers</button><button onClick={()=>{map.current?.setProjection({type:globe?'mercator':'globe'});setGlobe(!globe);}}>{globe?'Flat map':'Globe'}</button></div>
 {showLayers&&<div className="situation-layers"><div className="map-control-title">INTELLIGENCE LAYERS</div>{definitions.map(d=><button key={d.id} aria-pressed={layers[d.id]} onClick={()=>setLayers(s=>({...s,[d.id]:!s[d.id]}))}><i style={{background:d.color}}/><span>{d.label}<small>{d.reference?'Reference':d.id==='vessels'?'Source snapshot':'Source feed'}</small></span><b>{data[d.id].length}</b><em className={layers[d.id]?'enabled':''}/></button>)}<div className="map-layer-note">Clusters group nearby markers.<br/>Click a count to zoom in.</div></div>}
 {(!ready||error)&&<div className="intel-map-loading" role="status">{error||'Loading situation map…'}</div>}
 {focus&&<div className="situation-selection"><button className="icon-button" aria-label="Clear map selection" onClick={()=>setFocus(null)}><Icon name="close" size={14}/></button><span className="map-control-title">SELECTED CONTEXT</span><h3>{focus.name}</h3><p>{focus.detail}</p><small>News feed linked to this selection</small></div>}
 <div className="situation-map-status"><span><i/>{allPoints.features.length} enabled markers · {snapshots.length}/4 feeds fetched{failed?` · ${failed} unavailable`:''}</span><span>{snapshots.length?`Latest fetch ${dateTime(Math.max(...snapshots))}`:'Awaiting source snapshots'}</span><code>{cursor}</code></div>
 </div>;
}
