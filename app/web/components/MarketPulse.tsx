"use client";
import { useQuery } from "@tanstack/react-query";
import { apiGet, fmt, type Quote } from "../lib/api";
import { useTerminal } from "../store/terminal";
import Icon from "./Icon";
const markets = [{symbol:"SPY", name:"S&P 500 ETF"}, {symbol:"QQQ",name:"Nasdaq 100 ETF"}, {symbol:"GLD",name:"Gold ETF"}, {symbol:"TLT",name:"Treasury ETF"}];
export default function MarketPulse(){
 const setSymbol = useTerminal(s=>s.setActiveSymbol);
 const { data, error } = useQuery({queryKey:["market-pulse"],queryFn:()=>apiGet<Quote[]>("/api/quotes?symbols=SPY,QQQ,GLD,TLT"),refetchInterval:60000,staleTime:30000});
 return <section className="market-pulse" aria-label="Market snapshot">{markets.map(m=>{const q=data?.find(x=>x.symbol===m.symbol);const change=q?.changePercent;return <button key={m.symbol} className="pulse-card" onClick={()=>setSymbol(m.symbol)} aria-label={`Select ${m.symbol}`}><div className="pulse-top"><span>{m.name}</span><Icon name="arrow" size={15}/></div><div className="pulse-values"><strong>{fmt(q?.price)}</strong><span className={change==null?"dim":change>=0?"up":"down"}>{change==null ? error ? "Unavailable" : "Loading…" : `${change>=0?"+":""}${fmt(change)}%`}</span></div><small>{m.symbol} <span>· {q?.stale ? "Cached" : "Source quote"}</span></small></button>})}</section>;
}
