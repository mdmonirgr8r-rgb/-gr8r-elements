/// <reference types="@figma/plugin-typings" />
import type { Item, Report } from './messages';
type Api = Pick<PluginAPI, 'createNodeFromSvg' | 'createComponentFromNode'>;
/** Give every imported node a readable name and count what survived the import. */
export function label(root: FrameNode, it: Item): Report {
  const seen = new Set<string>(); let vectors = 0;
  const walk = (n: SceneNode, parent: string) => {
    if (n.name.startsWith(`${it.uid}-`)) n.name = n.name.slice(it.uid.length + 1).replace(/-/g, ' ');
    const own = it.layers.find((l) => l.replace(/-/g, ' ') === n.name); if (own) seen.add(own);
    if (/^(Vector|Rectangle|Ellipse|Group|Union|Clip path group|Mask group)( \d+)?$/.test(n.name) && parent) n.name = n.type === 'GROUP' ? `${parent} group` : `${parent} shape`;
    if (n.type === 'VECTOR' || n.type === 'RECTANGLE' || n.type === 'ELLIPSE' || n.type === 'BOOLEAN_OPERATION' || n.type === 'LINE') vectors++;
    if ('constraints' in n) n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    if ('children' in n) for (const c of n.children) walk(c, own ? n.name : parent);
  };
  for (const c of root.children) walk(c, '');
  return { name: it.name, expected: it.layers.length, found: seen.size, vectors };
}
export function build(api: Api, it: Item, size: number, component: boolean): { node: FrameNode | ComponentNode; report: Report } {
  const frame = api.createNodeFromSvg(it.svg); frame.name = `${it.name} / ${it.style}`; frame.fills = []; frame.clipsContent = false;
  const report = label(frame, it); if (Math.abs(frame.width - size) > .01) frame.rescale(size / frame.width);
  if (!component) return { node: frame, report };
  const c = api.createComponentFromNode(frame) as ComponentNode; c.description = [it.name, ...it.tags].join(', '); return { node: c, report };
}
const inInstance = (n: BaseNode | null): boolean => !!n && (n.type === 'INSTANCE' || inInstance(n.parent));
/** Same parent, same place in the layer order, same size. Returns null where Figma does not allow it. */
export function replaceWith(api: Api, old: SceneNode, it: Item, component: boolean) {
  const parent = old.parent; if (!parent || old.locked || inInstance(parent) || !('insertChild' in parent)) return null;
  const at = parent.children.indexOf(old as never), r = build(api, it, Math.max(1, Math.min(old.width, old.height)), component && parent.type !== 'COMPONENT' && parent.type !== 'COMPONENT_SET');
  parent.insertChild(at, r.node as never); r.node.x = old.x + (old.width - r.node.width) / 2; r.node.y = old.y + (old.height - r.node.height) / 2;
  if ('layoutPositioning' in old && 'layoutMode' in parent && parent.layoutMode !== 'NONE') r.node.layoutPositioning = old.layoutPositioning;
  old.remove(); return r;
}
