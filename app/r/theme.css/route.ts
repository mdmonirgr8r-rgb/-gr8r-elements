import { registry } from '@/lib/site/registry';
type Rules = { [k: string]: string | Rules };
/** The styles of the library as a plain file, from the same source as the install command. */
const print = (o: Rules, pad = ''): string => Object.entries(o).map(([k, v]) => (typeof v === 'string' ? `${pad}${k}: ${v};` : Object.keys(v).length ? `${pad}${k} {\n${print(v, `${pad}  `)}\n${pad}}` : `${pad}${k};`)).join('\n');
export const dynamic = 'force-static';
export const GET = () => new Response(`${print(registry.theme as Rules)}\n`, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
