/// <reference types="@figma/plugin-typings" />
import type { Item, Prefs, Report, SavedSet, ToCode, ToUi } from './messages';
import { build, replaceWith } from './nodes';
const say = (m: ToUi) => figma.ui.postMessage(m), GAP = 24;
figma.showUI(__html__, { width: 360, height: 600, themeColors: true });
const count = () => say({ type: 'selection', count: figma.currentPage.selection.length });
figma.on('selectionchange', count); figma.on('currentpagechange', count);
const summary = (r: Report[], verb: string) => { const lost = r.filter((x) => x.found < x.expected); return lost.length ? { text: `${verb} ${r.length}, but Figma merged layers in ${lost.map((x) => x.name).slice(0, 3).join(', ')}.`, bad: true } : { text: `${verb} ${r.length} ${r.length === 1 ? 'icon' : 'icons'} with ${r.reduce((n, x) => n + x.vectors, 0)} editable vectors.` }; };
figma.ui.onmessage = async (m: ToCode) => {
  try {
    if (m.type === 'ready') { say({ type: 'stored', sets: ((await figma.clientStorage.getAsync('sets')) as SavedSet[]) ?? [], prefs: ((await figma.clientStorage.getAsync('prefs')) as Partial<Prefs>) ?? {} }); count(); return; }
    if (m.type === 'store') { await figma.clientStorage.setAsync(m.key, m.value); return; }
    if (m.type === 'insert') {
      const made: SceneNode[] = [], report: Report[] = [], cols = Math.ceil(Math.sqrt(m.items.length)), c = figma.viewport.center, step = m.size + GAP, x0 = Math.round(c.x - (cols * step - GAP) / 2), y0 = Math.round(c.y - (Math.ceil(m.items.length / cols) * step - GAP) / 2);
      m.items.forEach((it: Item, i) => { const r = build(figma, it, m.size, m.component); figma.currentPage.appendChild(r.node); r.node.x = x0 + (i % cols) * step; r.node.y = y0 + Math.floor(i / cols) * step; made.push(r.node); report.push(r.report); });
      if (m.title && made.length > 1) { const s = figma.createSection(); s.name = m.title; const w = cols * step - GAP, h = Math.ceil(made.length / cols) * step - GAP; s.resizeWithoutConstraints(w + 80, h + 80); s.x = x0 - 40; s.y = y0 - 40; made.forEach((n) => { const { x, y } = n; s.appendChild(n); n.x = x - s.x; n.y = y - s.y; }); figma.currentPage.selection = [s]; } else figma.currentPage.selection = made;
      figma.viewport.scrollAndZoomIntoView(figma.currentPage.selection); figma.commitUndo(); say({ type: 'done', ...summary(report, 'Inserted'), report }); return;
    }
    if (m.type === 'replace') {
      const sel = [...figma.currentPage.selection]; if (!sel.length) { say({ type: 'done', text: 'Select a layer on the canvas first.', bad: true, report: [] }); return; }
      const next: SceneNode[] = [], report: Report[] = []; let skipped = 0;
      sel.forEach((old, i) => { const r = replaceWith(figma, old, m.items[i % m.items.length], m.component); if (r) { next.push(r.node); report.push(r.report); } else skipped++; });
      if (next.length) figma.currentPage.selection = next; figma.commitUndo();
      const s = summary(report, 'Replaced'); say({ type: 'done', text: skipped ? `${next.length ? `${s.text} ` : ''}${skipped} skipped. Layers that are locked or inside an instance cannot be replaced.` : s.text, bad: !!skipped || s.bad, report });
    }
  } catch (e) { say({ type: 'done', text: `Figma refused that: ${e instanceof Error ? e.message : String(e)}`, bad: true, report: [] }); }
};
