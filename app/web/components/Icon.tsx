import type { CSSProperties } from "react";
export type IconName = "grid" | "chart" | "globe" | "sparkles" | "search" | "plus" | "settings" | "arrow" | "chevron" | "folder" | "shield" | "link" | "close" | "sliders";
const paths: Record<IconName, string> = {
 grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
 chart: "M3 3v18h18 M6 14l4-4 4 3 6-8", globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3c5 5 5 13 0 18-5-5-5-13 0-18",
 sparkles: "m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3 M20 2v4 M18 4h4",
 search: "M19 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6", plus: "M12 5v14 M5 12h14",
 settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z",
 arrow: "M5 12h14 m-6-6 6 6-6 6", chevron: "m9 5 7 7-7 7", folder: "M3 6h7l2 3h9v11H3z",
 shield: "m12 3 9 4v6c0 5-9 9-9 9s-9-4-9-9V7z m-4 10 3 3 5-6", link: "m10 13 4-4 M8 16l-2 2a3 3 0 0 1-4-4l5-5a3 3 0 0 1 4 0 m2-1 2-2a3 3 0 0 1 4 4l-5 5a3 3 0 0 1-4 0",
 close: "m6 6 12 12 M6 18 18 6", sliders: "M4 7h16 M4 17h16 M8 4v6 M16 14v6"
};
export default function Icon({ name, size = 20, style }: { name: IconName; size?: number; style?: CSSProperties }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={paths[name]} /></svg>; }
