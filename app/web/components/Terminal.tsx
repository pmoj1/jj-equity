"use client";
import { useEffect, useState } from "react";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import CommandPalette from "./CommandPalette";
import WorkspaceSettings from "./WorkspaceSettings";
import Icon from "./Icon";
import ActivityBar from "./ActivityBar";
import CommandCentre from "./CommandCentre";
import { useTerminal } from "../store/terminal";
import { DESK_LABELS } from "../lib/workspace";
export default function Terminal() {
  const [customPanels, setCustomPanels] = useState(false);
  const setDesk = useTerminal(s => s.setDesk);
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
    <div className="jj-app-frame"><Sidebar /><div className="jj-workspace-column"><TopBar /><ActivityBar />
    <main id="workspace" tabIndex={-1} className="jj-main">
      <div className="command-desk-header"><div><span className="command-eyebrow">J&J / INTELLIGENCE TERMINAL</span><h1>{activeDesk === "intelligence" ? "Global situation" : DESK_LABELS[activeDesk]}</h1></div><div className="command-desk-actions">{activeDesk !== "intelligence" && <button className="term-btn" onClick={() => setDesk("intelligence")}><Icon name="globe" size={14}/>Open situation map</button>}<button className="primary-button" onClick={() => {setCustomPanels(true);setPanelsOpen(true);}} aria-expanded={panelsOpen}><Icon name="plus" size={15}/>Add panel</button></div></div>
      {activeDesk === "intelligence" ? <><CommandCentre/><section className="custom-desk-section"><button className="custom-desk-toggle" aria-expanded={customPanels} onClick={() => setCustomPanels(!customPanels)}><Icon name="grid" size={15}/>{customPanels?"Hide":"Show"} your custom intelligence panels<Icon name="chevron" size={12}/></button>{customPanels && <Workspace/>}</section></> : <><div className="workspace-toolbar"><div className="workspace-toolbar-title"><span className="section-dot"/><h2>{activeDesk === "markets" ? "Market workspace" : activeDesk === "research" ? "Research & positions" : "Your linked panels"}</h2><span className="workspace-save-label">Layouts saved locally</span></div><div className="workspace-context">{focus && <button className="term-btn" onClick={() => setFocus(null)}>Clear {focus.name}</button>}<div className="quick-symbols" aria-label="Quick market symbols">{["AAPL","NVDA","SPY"].map(symbol => <button key={symbol} onClick={() => setSymbol(symbol)}>{symbol}</button>)}</div></div></div><div className="desk-stage" key={activeDesk}><Workspace/></div></>}
      <footer className="jj-workspace-footer"><span>J&J Equity <span className="footer-dot">·</span> A wider perspective.</span><span>Source prices may be delayed. Check timestamps before decisions.</span></footer>
    </main></div></div><CommandPalette /><WorkspaceSettings />
  </div>;
}
