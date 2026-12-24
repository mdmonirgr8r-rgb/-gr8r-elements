# Agentic Component Library

The React components for AI agents that stand under Components in Gr8r Elements. They use the names `components/gr8r` and `lib/gr8r`, because that is where they land in a project.

| Folder | Content |
| --- | --- |
| `components/gr8r`, `lib/gr8r` | The components, exactly as people get them |
| `tokens` | Colors, sizes and times, for light and dark, and for the styles Clean and Classic |
| `catalog` | One line for each component, block and screen: name, description, other names, category. `notes*.ts` holds layout, accessibility, motion and use for each source file |
| `demos` | Live previews. The code on the pages is cut out of them. `demos/screens-*` and `demos/blocks-*` are generated |
| `blocks`, `screens`, `examples` | Larger parts and whole screens, made of the components |
| `site` | The page inside the preview frame |
| `docs` | Tokens, accessibility, implementation log, versions |

The pages that show all this (gallery, detail page, inspector) are in `components/gallery` of the app.

A new component takes four steps: the file in `components/gr8r`, a demo, a line in `catalog`, a note for its file. `npm run generate` refuses to write anything while one of them is missing.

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

`flows.mjs` does what people do. `sweep.mjs` checks every state in four widths, in light and dark, with axe; `sweep.mjs pages` does the same for blocks and screens, and `sweep.mjs all 1/2` takes the first half. `shots.mjs` compares pictures, `--update` writes them again. `node tests/install.mjs` puts every component into a new project with the real shadcn command and builds it.

Icons come from the Gr8r icon library: `npx tsx scripts/icons.ts ../..`
