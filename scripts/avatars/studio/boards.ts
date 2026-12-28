/* npx tsx boards.ts > boards.json: the pixel drawings as rows of colors, for the cubes. */
import { pixel } from '../../../lib/avatars/packs/pixel';
import { Board, PX } from '../../../lib/avatars/pixels';
const out: Record<string, unknown> = {}; let last: (string | null)[] = []; const svg = Board.prototype.svg; Board.prototype.svg = function () { last = (this as unknown as { c: (string | null)[] }).c; return svg.call(this); };
for (const [id, f] of Object.entries(pixel)) { const d = f(), g = d.face; out[id] = { cells: Array.from({ length: 32 }, (_, y) => last.slice(y * 32, y * 32 + 32)), face: { cx: (g.x - 12) / PX, cy: (g.y - 11) / PX, g: g.gap / PX, color: g.color, m: g.mouth ? (g.mouth.y - 11) / PX : undefined, mc: g.mouth?.color } }; }
process.stdout.write(JSON.stringify(out));
