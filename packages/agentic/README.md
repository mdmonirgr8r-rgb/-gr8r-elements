# Agentic Component Library

The React components for AI agents that stand under Components in Gr8r Elements. They use the names `components/gr8r` and `lib/gr8r`, because that is where they land in a project.

| Folder | Content |
| --- | --- |
| `components/gr8r`, `lib/gr8r` | The components, exactly as people get them |
| `tokens` | Colors, sizes and times. Everything else is made from them |
| `catalog` | Names, descriptions, notes on layout and accessibility |
| `demos`, `examples` | Live previews and six whole screens. The code on the pages is cut out of them |
| `site` | Preview and settings, used by the pages in `app` |
| `docs` | Tokens, accessibility, connecting an agent, versions |

In this folder:

```bash
npm run generate
```

```bash
npm run check && npm test
```

Browser tests need a running site and its address in `BASE_URL`:

```bash
BASE_URL=http://localhost:3000 node tests/e2e/flows.mjs
```

`sweep.mjs` checks every state in every width, `shots.mjs` compares pictures.

Icons come from the Gr8r icon library: `npx tsx scripts/icons.ts ../..`
