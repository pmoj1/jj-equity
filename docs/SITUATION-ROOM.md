# J&J Equity situation room

The Situation room replaces the large introductory banner with a dense map and news workspace. The other three desks retain their saved panels and layouts. Custom intelligence panels remain accessible under the situation view. No saved desk, ledger or AI connection is reset.

## Map

The MapLibre basemap uses CARTO Dark Matter, one of the providers supported by the bundled World Monitor source, with OpenFreeMap fallback. It is inspired by World Monitor's interaction and information density; it is not the entire upstream DeckGL interface.

Enabled point layers share a clustered GeoJSON source. Clicking a cluster expands it; clicking a marker selects its actual supplied coordinates and links intelligence headlines to that context. Country-risk points are explicitly approximate country centres, not event locations. Regional presets and Mercator/globe switching are available.

Source snapshots: country scores, USGS earthquake reports, chokepoints and AIS density zones. Reference overlays: curated conflict regions, ports and pipelines. AIS zones are not individual live vessel positions. Counts describe supplied records, not exhaustive global coverage. Source fetch timestamps and failed-source counts remain visible.

## Activity

A bounded, deduplicated headline rail and five-symbol market strip make updates visible. Headline rotation pauses on hover, focus and reduced-motion preference, with a manual pause button. Snapshot values are never fabricated and market prices retain delay notices. Shipping, energy and theater-posture feeds appear beneath the map.

## Validation

Production Next.js compilation and TypeScript validation pass. Desktop visual verification confirmed basemap and markers render, cluster clicks zoom, the Ports layer toggles on and updates the enabled marker count, the World preset restores the global view, and all four map feeds fetched successfully. `JJ_NO_BUILD_CACHE=1` optionally disables webpack's disk cache for low-space builds without skipping type checking.
