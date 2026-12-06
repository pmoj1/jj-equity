# J&J Equity — Glass workspace

The desktop interface uses a translucent navigation rail, calm blue glass surfaces, a market snapshot sourced from the existing quote API, and contextual desks. It keeps the existing ledger, panel library, symbol links, workspace backups and intelligence views. UI colors retain text labels for gains/losses. Reduced motion and reduced transparency preferences are supported; chart animation is intentionally restrained. The mobile navigation has four labeled destinations.

## OpenAI connection

In the Mac application, open Workspace settings → Data connections → Connect OpenAI. Enter a fresh OpenAI project API key and an exact model ID available to that project. The server verifies model visibility without generating paid text, saves credentials in a mode-0600 file in Electron's existing user-data directory, and never returns the key. This verifies model visibility, not Responses API compatibility or billing quota. A research request is needed for an end-to-end generation check.

The endpoint is enabled only when the desktop launcher sets JJ_AI_CONFIG_FILE. It is unavailable in the hosted configuration. Hosted credentials belong in Render's environment settings; never commit them. Revoke any key pasted into chat before configuring its replacement.

## GitHub-backed hosting

`render.yaml` describes one Docker web service with a persistent private disk. The public Next.js app requires HTTP Basic authentication over Render HTTPS. Set JJ_ACCESS_USER, a JJ_ACCESS_PASSWORD of at least 16 characters, OPENAI_API_KEY and OPENAI_MODEL in the provider's secret form. The API runs on loopback and generates a separate internal API key. A public request cannot retrieve the OpenAI key. Login gates the portfolio and paid AI proxy.

The Starter service and persistent disk are paid provider resources: review current pricing before applying the Blueprint. No subscription is created by committing this file. GitHub commits can trigger deployments after the service is provisioned and linked.

The hosted app starts with a new portfolio ledger. It does not upload the Mac's portfolio data. The container includes the existing World Monitor intelligence sidecar, compiled in a separate build stage. It runs on loopback with a fresh internal token. Feed availability still depends on upstream credentials and data-provider availability. The source repository and AGPL notices remain accessible from Settings.

## Data-provider review

The installed public API discovery workflow was used to review the public-apis Finance directory and official SEC EDGAR and FRED documentation. SEC submissions/XBRL are official filing data; FRED provides macroeconomic series. These are not substitutes for licensed real-time market prices. Existing provider adapters are retained; no new provider accounts or paid subscriptions were created. Preserve source/timestamp labels, rate limits and unavailable states.

References checked 7 December 2026:
- https://github.com/public-apis/public-apis#finance
- https://www.sec.gov/search-filings/edgar-application-programming-interfaces
- https://fred.stlouisfed.org/docs/api/fred/
- https://developers.openai.com/api/reference/resources/models/methods/retrieve
- https://render.com/docs/blueprint-spec
