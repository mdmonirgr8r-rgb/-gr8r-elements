import { readFileSync } from 'node:fs';
import { AVATARS, drawing, renderAvatar } from '../../lib/avatars';
(async () => { const o: [string, string][] = []; for (const a of AVATARS) o.push([a.id, renderAvatar(a, await drawing(a), { size: 320, large: true, styles: true, uid: `${a.id}-`, picture: (f) => `data:image/webp;base64,${readFileSync(`public/avatars/solid/${f}`).toString('base64')}` })]); process.stdout.write(JSON.stringify(o)); })();
