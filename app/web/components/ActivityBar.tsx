"use client";
import {useEffect,useMemo,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {apiGet,fmt,type Quote} from '../lib/api';
import {useIntel,type Digest,safeLink} from './intelligence/data';
import {useTerminal} from '../store/terminal';
export default function ActivityBar(){
 const setSymbol=useTerminal(s=>s.setActiveSymbol);const headlines=useIntel<Digest>('headlines');
 const {data,error}=useQuery({queryKey:['command-ticker'],queryFn:()=>apiGet<Quote[]>('/api/quotes?symbols=SPY,QQQ,GLD,USO,BTC-USD'),staleTime:30000,refetchInterval:60000});
 const stories=useMemo(()=>{const seen=new Set<string>();return Object.values(headlines.data?.data.categories||{}).flatMap(c=>c.items).filter(s=>{if(seen.has(s.link))return false;seen.add(s.link);return true;}).sort((a,b)=>b.publishedAt-a.publishedAt).slice(0,12);},[headlines.data]);
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 useEffect(()=>{if(paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>{if(document.visibilityState==='visible')setIndex(i=>i+1);},12000);return ()=>clearInterval(timer);},[paused]);
 const item=stories.length?stories[index%stories.length]:undefined;
 return <><div className="command-ticker" aria-label="Market quote snapshots"><span className="ticker-label">MARKET PULSE</span>{['SPY','QQQ','GLD','USO','BTC-USD'].map(symbol=>{const q=data?.find(x=>x.symbol===symbol);return <button key={symbol} onClick={()=>setSymbol(symbol)}><b>{symbol.replace('-USD','')}</b><span>{fmt(q?.price)}</span><em className={q?.changePercent==null?'dim':q.changePercent>=0?'up':'down'}>{q?.changePercent==null?'—':`${q.changePercent>=0?'+':''}${fmt(q.changePercent)}%`}</em></button>})}<small>{error?'Feed unavailable':'Source prices may be delayed'}</small></div>
 <div className="command-wire" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)}><span className="wire-badge">NEWS WIRE</span>{item?<a key={item.link} href={safeLink(item.link)} target="_blank" rel="noopener noreferrer"><span>{item.source}</span>{item.title}</a>:<span className="dim">{headlines.error?'News feed unavailable': 'Fetching source headlines…'}</span>}<button onClick={()=>setPaused(p=>!p)} aria-label={paused?'Resume headline rotation':'Pause headline rotation'}>{paused?'Resume':'Pause'}</button></div></>;
}
