# Gr8r Elements for Figma

## Install

1. Run `npm run build:figma`.
2. In the Figma desktop app, open a design file and choose **Plugins > Development > Import plugin from manifest**.
3. Pick `plugins/figma/manifest.json`.

## Use

- Click icons to select them, then **Insert**. Double-click inserts one at once.
- Select layers on the canvas and choose **Replace** to swap them. Position, size and layer order stay. Locked layers and layers inside instances are skipped, and the plugin says so.
- Tick **Component** to insert components instead of frames.
- **Save set** keeps a selection in this plugin. **Collections** also lists the curated sets.
- In the web app, open a collection and choose **Copy for Figma**, then paste into the plugin's search field.

The library ships inside the plugin and the manifest blocks all network access.

## How layers survive

The renderer names every group. `src/nodes.ts` imports the SVG, turns those ids into layer names, and compares the result with the list it sent. If Figma merged anything, the status line names the icons.

`src/code.ts` is the controller, `src/ui.ts` the interface, `src/nodes.ts` the node logic.
