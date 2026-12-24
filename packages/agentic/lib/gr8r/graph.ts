/** Layout for workflows and networks. Pure functions, so they also run on a server or in a test. */
export interface GNode {
  id: string;
  x?: number;
  y?: number;
}
export interface GEdge {
  id?: string;
  from: string;
  to: string;
}
export interface Point {
  x: number;
  y: number;
}
export const NODE_W = 208,
  NODE_H = 64;

/** Steps in columns (`right`) or rows (`down`). Loops are allowed: the edge that closes one is ignored for the order. */
export function layered(
  nodes: readonly GNode[],
  edges: readonly GEdge[],
  {
    direction = 'right',
    width = NODE_W,
    height = NODE_H,
    gapMain = 72,
    gapCross = 28,
  }: { direction?: 'right' | 'down'; width?: number; height?: number; gapMain?: number; gapCross?: number } = {},
): Map<string, Point> {
  const ids = new Set(nodes.map((n) => n.id)),
    out = new Map<string, string[]>(),
    inn = new Map<string, string[]>(),
    real: GEdge[] = [],
    seen = new Map<string, 1 | 2>();
  for (const e of edges)
    if (ids.has(e.from) && ids.has(e.to) && e.from !== e.to) out.set(e.from, [...(out.get(e.from) ?? []), e.to]);
  for (const root of nodes) {
    if (seen.has(root.id)) continue;
    const stack: [string, number][] = [[root.id, 0]];
    seen.set(root.id, 1);
    while (stack.length) {
      const top = stack[stack.length - 1],
        to = out.get(top[0])?.[top[1]++];
      if (to === undefined) {
        seen.set(top[0], 2);
        stack.pop();
      } else if (seen.get(to) !== 1) {
        real.push({ from: top[0], to });
        if (!seen.has(to)) {
          seen.set(to, 1);
          stack.push([to, 0]);
        }
      }
    }
  }
  for (const e of real) inn.set(e.to, [...(inn.get(e.to) ?? []), e.from]);
  const rank = new Map<string, number>(),
    get = (id: string): number => {
      const r = rank.get(id);
      if (r !== undefined) return r;
      rank.set(id, 0);
      const v = Math.max(-1, ...(inn.get(id) ?? []).map(get)) + 1;
      rank.set(id, v);
      return v;
    };
  const cols: string[][] = [];
  for (const n of nodes) (cols[get(n.id)] ??= []).push(n.id);
  const place = new Map<string, number>(),
    mid = (l?: string[]) => (l?.length ? l.reduce((s, x) => s + (place.get(x) ?? 0), 0) / l.length : undefined);
  cols.forEach((c) => c.forEach((id, i) => place.set(id, i - (c.length - 1) / 2)));
  for (let k = 0; k < 4; k++)
    for (const c of k % 2 ? [...cols].reverse() : cols) {
      const w = new Map(c.map((id) => [id, mid(k % 2 ? out.get(id) : inn.get(id)) ?? place.get(id)!]));
      c.sort((a, b) => w.get(a)! - w.get(b)!);
      c.forEach((id, i) => place.set(id, i - (c.length - 1) / 2));
    }
  const main = (direction === 'right' ? width : height) + gapMain,
    cross = (direction === 'right' ? height : width) + gapCross,
    low = Math.min(0, ...place.values()),
    pos = new Map<string, Point>();
  for (const n of nodes) {
    const a = rank.get(n.id)! * main,
      b = (place.get(n.id)! - low) * cross;
    pos.set(
      n.id,
      n.x !== undefined && n.y !== undefined
        ? { x: n.x, y: n.y }
        : direction === 'right'
          ? { x: a, y: b }
          : { x: b, y: a },
    );
  }
  return pos;
}
/** The best connected node in the middle, the others around it. */
export function radial(
  nodes: readonly GNode[],
  edges: readonly GEdge[],
  { width = NODE_W, height = NODE_H }: { width?: number; height?: number } = {},
): Map<string, Point> {
  const deg = (id: string) => edges.filter((e) => e.from === id || e.to === id).length,
    hub = nodes.reduce<GNode | undefined>((a, n) => (!a || deg(n.id) > deg(a.id) ? n : a), undefined),
    rest = nodes.filter((n) => n !== hub),
    rx = Math.max(width * 1.35, (rest.length * width * 1.15) / (2 * Math.PI)),
    ry = Math.max(height * 2.4, (rest.length * height * 1.6) / Math.PI),
    pos = new Map<string, Point>();
  if (hub) pos.set(hub.id, { x: hub.x ?? rx, y: hub.y ?? ry });
  rest.forEach((n, i) => {
    const t = (i / rest.length) * Math.PI * 2 - Math.PI / 2;
    pos.set(n.id, { x: n.x ?? Math.round(rx + rx * Math.cos(t)), y: n.y ?? Math.round(ry + ry * Math.sin(t)) });
  });
  return pos;
}
export function bounds(pos: ReadonlyMap<string, Point>, w = NODE_W, h = NODE_H) {
  const p = [...pos.values()];
  if (!p.length) return { x: 0, y: 0, width: w, height: h };
  const x = Math.min(...p.map((q) => q.x)),
    y = Math.min(...p.map((q) => q.y));
  return { x, y, width: Math.max(...p.map((q) => q.x)) + w - x, height: Math.max(...p.map((q) => q.y)) + h - y };
}
/** A curve from the edge of one box to the edge of another, leaving on the side that faces the target. */
export function connect(a: Point, b: Point, w = NODE_W, h = NODE_H): { d: string; mid: Point; /** Where it leaves and where it arrives. */ p: Point; q: Point; /** The way it runs. */ side: boolean; sign: number } {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    side = Math.abs(dx) >= w * 0.9 || Math.abs(dx) > Math.abs(dy) * 2,
    s = side ? Math.sign(dx) || 1 : Math.sign(dy) || 1;
  const p = side ? { x: a.x + (s > 0 ? w : 0), y: a.y + h / 2 } : { x: a.x + w / 2, y: a.y + (s > 0 ? h : 0) },
    q = side ? { x: b.x + (s > 0 ? 0 : w), y: b.y + h / 2 } : { x: b.x + w / 2, y: b.y + (s > 0 ? 0 : h) },
    k = Math.max(20, Math.abs(side ? q.x - p.x : q.y - p.y) / 2) * s;
  return {
    d: side
      ? `M${p.x} ${p.y}C${p.x + k} ${p.y} ${q.x - k} ${q.y} ${q.x} ${q.y}`
      : `M${p.x} ${p.y}C${p.x} ${p.y + k} ${q.x} ${q.y - k} ${q.x} ${q.y}`,
    mid: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
    p,
    q,
    side,
    sign: s,
  };
}
/** Would this edge close a loop? */
export function closesLoop(edges: readonly GEdge[], from: string, to: string) {
  if (from === to) return true;
  const seen = new Set<string>(),
    go = [to];
  while (go.length) {
    const id = go.pop()!;
    if (id === from) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const e of edges) if (e.from === id) go.push(e.to);
  }
  return false;
}
