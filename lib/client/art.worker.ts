/** Draws icons away from the page, so scrolling and typing never wait for a drawing. */
import { GLYPH_MAP, renderIcon, type RenderOptions } from '@gr8rstudio/core';
const page = self as unknown as { onmessage: (e: MessageEvent<[string, string, RenderOptions][]>) => void; postMessage: (m: [string, string][]) => void };
page.onmessage = ({ data }) => page.postMessage(data.map(([key, id, o]) => { const g = GLYPH_MAP.get(id); return [key, g ? renderIcon(g, o) : '']; }));
