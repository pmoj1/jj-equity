"use client";
import { useEffect } from "react";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import CommandPalette from "./CommandPalette";
import WorkspaceSettings from "./WorkspaceSettings";
import Icon from "./Icon";
import MarketPulse from "./MarketPulse";
import { useTerminal } from "../store/terminal";
import { DESK_LABELS } from "../lib/workspace";
const DESK_DESCRIPTION = { personal: "Your saved arrangement. Bring the panels that matter together.", markets: "Prices, companies and the context behind the move.", intelligence: "Follow the events connecting countries, commodities and supply routes.", research: "Keep your ledger, calendar and research questions in one place." };
export default function Terminal() {
  const focus = useTerminal((s) => s.intelFocus);
  const setFocus = useTerminal((s) => s.setIntelFocus);
  const setSymbol = useTerminal((s) => s.setActiveSymbol);
  const openSearch = useTerminal((s) => s.setCommandOpen);
  const addWidget = useTerminal((s) => s.addWidget);
  const activeDesk = useTerminal((s) => s.activeDesk);
  const panelsOpen = useTerminal((s) => s.panelsOpen);
  const setPanelsOpen = useTerminal((s) => s.setPanelsOpen);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); useTerminal.getState().setSettingsOpen(false); setPanelsOpen(false); openSearch(true); return; }
      if (event.key === "Escape" && useTerminal.getState().panelsOpen) { setPanelsOpen(false); return; }
      if (useTerminal.getState().settingsOpen || useTerminal.getState().commandOpen) return;
      if ((event.target as HTMLElement)?.closest("input,textarea,select,[contenteditable=true]")) return;
      if (event.altKey) {
        const types = ["chart", "quote", "news", "screener", "heatmap", "crypto", "options", "portfolio", "ai"] as const;
        const type = types[Number(event.key) - 1];
        if (type) { event.preventDefault(); addWidget(type); }
      }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [openSearch, addWidget, setPanelsOpen]);
  return <div className="jj-shell glass-shell">
    <a className="jj-skip" href="#workspace">Skip to workspace</a>
    <div className="jj-app-frame"><Sidebar /><div className="jj-workspace-column"><TopBar />
    <main id="workspace" tabIndex={-1} className="jj-main">
      <div className="workspace-intro"><div><p className="workspace-owner">YOUR PERSPECTIVE, CONNECTED</p><h1>{activeDesk === "markets" ? "The market, in focus." : activeDesk === "intelligence" ? "See the bigger picture." : activeDesk === "research" ? "Make room for insight." : "A desk of your own."}</h1><p>{DESK_DESCRIPTION[activeDesk]}</p></div><button className="primary-button" onClick={() => setPanelsOpen(true)} aria-expanded={panelsOpen}><Icon name="plus" size={17}/>Add panel</button></div>
      {activeDesk === "markets" && <MarketPulse />}
      <div className="workspace-toolbar"><div className="workspace-toolbar-title"><span className="section-dot"/><h2>{DESK_LABELS[activeDesk]}</h2><span className="workspace-save-label">Saved on this device</span></div><div className="workspace-context">{focus && <button className="term-btn" onClick={() => setFocus(null)}>Clear {focus.name}</button>}<div className="quick-symbols" aria-label="Quick market symbols">{["AAPL","NVDA","SPY"].map(symbol => <button key={symbol} onClick={() => setSymbol(symbol)}>{symbol}</button>)}</div></div></div>
      <div className="desk-stage" key={activeDesk}><Workspace /></div>
      <footer className="jj-workspace-footer"><span>J&J Equity <span className="footer-dot">·</span> A wider perspective.</span><span>Source prices may be delayed. Check timestamps before decisions.</span></footer>
    </main></div></div><CommandPalette /><WorkspaceSettings />
  </div>;
}
