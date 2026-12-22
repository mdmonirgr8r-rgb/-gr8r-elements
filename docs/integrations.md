# Integrations

`npm run build:packages` builds all of these.

| Integration | Source | Output | Setup |
| --- | --- | --- | --- |
| React | `packages/icons/src.tsx` | `packages/icons/dist` | [Package README](../packages/icons/README.md) |
| MCP | `packages/mcp-server/src` | `packages/mcp-server/dist/stdio.js`, and `/api/mcp` in the app | [Server README](../packages/mcp-server/README.md) |
| Figma | `plugins/figma/src` | `plugins/figma/dist` | [Plugin README](../plugins/figma/README.md) |
| Framer | `lib/content/framer.ts` | `integrations/framer/LumoraIcon.tsx`, `public/framer/engine.js` | [Component README](../integrations/framer/README.md) |
| Webflow | `components/pages/webflow.tsx` | Embed code made in the app | Webflow page in the app |
