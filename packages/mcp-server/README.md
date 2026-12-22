# Lumora MCP server

Twelve tools that let an AI client search the library and export icons. Two ways to connect, both with an API key from Account.

**Over HTTP**, at `/api/mcp` on your deployment:

```json
{ "mcpServers": { "lumora": { "type": "http", "url": "https://your-site/api/mcp", "headers": { "Authorization": "Bearer lum_your_key" } } } }
```

**Locally over stdio**. Run `npm run build:mcp`, then:

```json
{ "mcpServers": { "lumora": { "command": "node", "args": ["/absolute/path/packages/mcp-server/dist/stdio.js"], "env": { "LUMORA_API_URL": "https://your-site", "LUMORA_API_KEY": "lum_your_key" } } } }
```

Tools: `search_icons`, `get_icon`, `get_icon_svg`, `get_icon_metadata`, `get_icon_styles`, `get_icon_variants`, `get_icon_animation`, `get_icon_sound_metadata`, `export_icon`, `export_collection`, `get_react_component`, `list_categories`.

Inputs are validated against a schema. Unknown icons return an error the client can read. The HTTP endpoint allows 120 requests a minute per key. The stdio server loads the library once and refreshes it every five minutes.
