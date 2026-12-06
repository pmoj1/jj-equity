FROM node:24-bookworm-slim AS build
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY app/package.json app/package-lock.json ./
COPY app/server/package.json server/package.json
COPY app/web/package.json web/package.json
RUN npm ci
COPY app/server server
COPY app/web web
RUN npm run build -w web
RUN node --input-type=module -e 'import {build} from "esbuild"; await build({entryPoints:["server/src/index.ts"],outfile:"api/index.mjs",bundle:true,platform:"node",format:"esm",external:["better-sqlite3"],banner:{js:"import { createRequire as __createRequire } from \"node:module\"; const require = __createRequire(import.meta.url);"}})'
FROM node:24-bookworm-slim AS intelligence-build
WORKDIR /worldmonitor
COPY worldmonitor/package.json worldmonitor/package-lock.json ./
RUN npm ci --ignore-scripts
COPY worldmonitor .
RUN node scripts/generate-inventory-facts.mjs && node docker/build-handlers.mjs
FROM node:24-bookworm-slim AS intelligence-deps
WORKDIR /dependencies
COPY worldmonitor/docker/runtime-package.json ./package.json
COPY worldmonitor/docker/runtime-package-lock.json ./package-lock.json
RUN npm ci --omit=dev --omit=optional --ignore-scripts
FROM node:24-bookworm-slim AS runtime
WORKDIR /opt/jj
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=10000 DATA_DIR=/var/data JJ_REQUIRE_LOGIN=1
COPY --from=build /workspace/api ./api
COPY --from=build /workspace/node_modules/better-sqlite3 ./node_modules/better-sqlite3
COPY --from=build /workspace/web/.next/standalone ./web
COPY --from=build /workspace/web/.next/static ./web/web/.next/static
COPY --from=build /workspace/web/public ./web/web/public
COPY --from=intelligence-build /worldmonitor/api ./worldmonitor/api
COPY --from=intelligence-build /worldmonitor/shared ./worldmonitor/shared
COPY --from=intelligence-build /worldmonitor/data ./worldmonitor/data
COPY --from=intelligence-build /worldmonitor/src-tauri/sidecar/local-api-server.mjs ./worldmonitor/local-api-server.mjs
COPY --from=intelligence-build /worldmonitor/src-tauri/sidecar/package.json ./worldmonitor/package.json
COPY --from=intelligence-build /worldmonitor/LICENSE ./worldmonitor/LICENSE
COPY --from=intelligence-deps /dependencies/node_modules ./worldmonitor/node_modules
COPY app/desktop/intelligence-service.cjs ./intelligence-service.cjs
COPY app/hosting/start.cjs ./start.cjs
COPY LICENSE SOURCE-NOTICES.md ./
RUN mkdir -p /var/data && chown -R node:node /var/data /opt/jj
USER node
EXPOSE 10000
CMD ["node","start.cjs"]
