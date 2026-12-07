"use client";
import GlobalMap from './intelligence/GlobalMap';
import NewsIntelligence from './intelligence/NewsIntelligence';
import OperationalFeeds from './intelligence/OperationalFeeds';
import {useIntel,type Risks,type Quake,type Digest,type Choke} from './intelligence/data';
import {useTerminal} from '../store/terminal';
export default function CommandCentre(){
 const risk=useIntel<Risks>('risk',180000),quakes=useIntel<{earthquakes:Quake[]}>('earthquakes'),news=useIntel<Digest>('headlines'),shipping=useIntel<{chokepoints:Choke[]}>('shipping',300000);
 const selected=useTerminal(s=>s.intelFocus);
 const stories=new Set(Object.values(news.data?.data.categories||{}).flatMap(c=>c.items.map(i=>i.link))).size;
 const stats=[{label:'Source headlines',value:news.data?stories:'—',tone:'cyan'}, {label:'Elevated country scores',value:risk.data?risk.data.data.ciiScores.filter(s=>s.combinedScore>=60).length:'—',tone:'red'}, {label:'Earthquake reports',value:quakes.data?quakes.data.data.earthquakes.length:'—',tone:'amber'}, {label:'Monitored chokepoints',value:shipping.data?shipping.data.data.chokepoints.length:'—',tone:'violet'}];
 return <div className="command-centre"><div className="command-metrics">{stats.map(s=><div key={s.label} className={`command-metric ${s.tone}`}><i/><span>{s.label}</span><strong>{s.value}</strong></div>)}</div>
 <div className="situation-layout"><section className="situation-map-panel"><header className="command-panel-heading"><div><span className="signal-dot"/>GLOBAL SITUATION MAP</div><span>OBSERVATIONS + REFERENCE LAYERS</span></header><GlobalMap/></section><section className="situation-news"><header className="command-panel-heading"><div><span className="signal-dot coral"/>INTELLIGENCE WIRE</div><span>{selected?'CONTEXT LINKED':'GLOBAL FEED'}</span></header><NewsIntelligence/></section></div>
 <div className="operations-row">{([{kind:'shipping-intel',label:'SUPPLY ROUTES',sub:'Chokepoint watch'},{kind:'energy-intel',label:'ENERGY DESK',sub:'Commodity snapshots'},{kind:'military-intel',label:'THEATER POSTURE',sub:'Reported activity'}] as const).map(item=><section key={item.kind} className="operations-card"><header className="command-panel-heading"><div>{item.label}</div><span>{item.sub}</span></header><OperationalFeeds kind={item.kind}/></section>)}</div></div>;
}
