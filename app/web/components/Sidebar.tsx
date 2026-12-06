"use client";
import { useEffect, useRef, useState } from "react";
import { useTerminal } from "../store/terminal";
import { DESKS, DESK_LABELS, WIDGET_GROUPS, WIDGET_TITLES } from "../lib/workspace";
import Icon, { type IconName } from "./Icon";
const icons: Record<string, IconName> = { personal: "grid", markets: "chart", intelligence: "globe", research: "sparkles" };
export default function Sidebar() {
 const addWidget = useTerminal(s => s.addWidget), open = useTerminal(s => s.panelsOpen), close = useTerminal(s => s.setPanelsOpen);
 const desk = useTerminal(s => s.activeDesk), setDesk = useTerminal(s => s.setDesk), widgets = useTerminal(s => s.widgets);
 const settings = useTerminal(s => s.setSettingsOpen), setSymbol = useTerminal(s => s.setActiveSymbol), watchlist = useTerminal(s => s.watchlist);
 const [search, setSearch] = useState(""); const dialog = useRef<HTMLDivElement>(null);
 useEffect(() => {
  if (!open) return;
  const previous = document.activeElement as HTMLElement | null;
  dialog.current?.querySelector<HTMLInputElement>("input")?.focus();
  const onKey = (event: KeyboardEvent) => {
   if (event.key === "Escape") close(false);
   if (event.key !== "Tab") return;
   const buttons = Array.from(dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled),input") || []);
   const first = buttons[0], last = buttons[buttons.length - 1];
   if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
   if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  document.addEventListener("keydown", onKey); return () => { document.removeEventListener("keydown", onKey); previous?.focus(); };
 }, [open, close]);
 return <>
 <aside className="glass-sidebar">
  <a className="glass-brand" href="#workspace" aria-label="J&J Equity workspace"><span className="glass-brand-mark">J<span>&</span>J</span><span>J&J Equity<small>A wider perspective.</small></span></a>
  <div className="sidebar-section-label">WORKSPACE</div>
  <nav aria-label="Research desks" className="glass-navigation">{DESKS.map(id => <button key={id} aria-current={desk === id ? "page" : undefined} className={desk === id ? "selected" : ""} onClick={() => setDesk(id)}><Icon name={icons[id]} /><span>{DESK_LABELS[id]}</span>{desk === id && <span className="nav-active-dot" />}</button>)}</nav>
  <div className="sidebar-section-label watchlist-heading">QUICK LOOK <span>{watchlist.length}</span></div>
  <div className="sidebar-symbols">{watchlist.slice(0, 5).map(symbol => <button key={symbol} onClick={() => {setSymbol(symbol); setDesk("markets");}}><span className="symbol-avatar">{symbol.slice(0, 1)}</span><span>{symbol}</span><Icon name="chevron" size={14} /></button>)}</div>
  <button className="sidebar-add" onClick={() => close(true)} aria-expanded={open}><Icon name="plus" size={18} />Add a panel</button>
  <div className="sidebar-bottom"><div className="private-workspace"><Icon name="shield" size={16}/><span>Your personal workspace</span></div><button className="sidebar-settings" onClick={() => settings(true)}><span className="profile-avatar">JH</span><span>Jay-deane Huni<small>Workspace settings</small></span><Icon name="settings" size={18}/></button></div>
 </aside>
 {open && <div className="panel-library-overlay" onMouseDown={e => {if(e.target === e.currentTarget) close(false);}}><div ref={dialog} className="glass-panel-library" role="dialog" aria-modal="true" aria-labelledby="library-heading"><header><div><span className="eyebrow">MAKE ROOM FOR AN IDEA</span><h2 id="library-heading">Your panel library</h2></div><button className="icon-button" onClick={() => close(false)} aria-label="Close panel library"><Icon name="close"/></button></header><input aria-label="Find a panel" placeholder="Search charts, tools, and intelligence…" value={search} onChange={e => setSearch(e.target.value)} />{WIDGET_GROUPS.map(group => <section className="panel-group" key={group.label}><h3>{group.label}</h3>{group.items.filter(type => WIDGET_TITLES[type].toLowerCase().includes(search.toLowerCase())).map(type => <button key={type} onClick={() => addWidget(type)} disabled={widgets.length >= 100}><span>{WIDGET_TITLES[type]}</span><Icon name="plus" size={16}/></button>)}</section>)}{search && !WIDGET_GROUPS.some(g => g.items.some(t => WIDGET_TITLES[t].toLowerCase().includes(search.toLowerCase()))) && <p className="dim">No matching panels. Try another name.</p>}<p className="panel-library-foot">{widgets.length} panels on this desk · Layouts save automatically.</p></div></div>}
 </>;
}
