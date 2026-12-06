"use client";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { apiGet } from "../lib/api";
import { providerState, type ServiceStatus } from "../lib/status";
import { useTerminal } from "../store/terminal";
import { DESK_LABELS } from "../lib/workspace";
import Icon from "./Icon";
export default function TopBar() {
 const openSearch=useTerminal(s=>s.setCommandOpen), settings=useTerminal(s=>s.setSettingsOpen), symbol=useTerminal(s=>s.activeSymbol), desk=useTerminal(s=>s.activeDesk);
 const [time,setTime]=useState("");
 useEffect(()=>{const update=()=>setTime(new Date().toLocaleTimeString("en-AU",{timeZone:"Australia/Perth",hour:"2-digit",minute:"2-digit"})); update();const timer=setInterval(update,60000);return ()=>clearInterval(timer);},[]);
 const {data,error}=useQuery({queryKey:["status"],queryFn:()=>apiGet<ServiceStatus>("/api/status"),refetchInterval:30000});
 const available=data?.providers?.filter(p=>providerState(p)==="available").length||0;
 return <header className="jj-topbar"><div className="topbar-breadcrumb"><span>Workspace</span><Icon name="chevron" size={13}/><b>{DESK_LABELS[desk]}</b></div><button className="desk-search" onClick={()=>openSearch(true)} aria-label={`Search symbols; active symbol ${symbol}`}><Icon name="search" size={18}/><span>Search companies, symbols…</span><kbd>⌘ K</kbd></button><div className="topbar-time"><span>PERTH</span><time>{time||"--:--"}</time></div><button className="desk-connection" onClick={()=>settings(true)} aria-label="Open settings and data connections"><i className={error?"is-error":available?"is-available":"is-idle"}/><span>{error?"Offline":available?"Connected":"Connecting"}</span><Icon name="sliders" size={18}/></button></header>;
}
