import { fork } from 'node:child_process';
/** Splits a check over several processes in small runs, so memory never piles up. The script itself runs again with SHARD="3/60". */
export async function shards<T>(url: string, runs: number, at = 4, say?: (done: number) => void): Promise<T[]> {
  const out: T[] = []; let next = 0, done = 0;
  const one = async () => { while (next < runs) { const k = next++; out[k] = await new Promise<T>((ok, no) => { let got: T | undefined; const w = fork(new URL(url), process.argv.slice(2), { env: { ...process.env, SHARD: `${k}/${runs}` }, execArgv: [...process.execArgv, '--expose-gc'] }); w.on('message', (m) => { got = m as T; }); w.on('exit', (c) => (got === undefined ? no(new Error(`Part ${k} stopped with code ${c}.`)) : ok(got))); }); say?.(++done); } };
  await Promise.all(Array.from({ length: at }, one)); return out;
}
/** The part this process has to do, or null in the main process. */
export const shard = (): [number, number] | null => (process.env.SHARD ? (process.env.SHARD.split('/').map(Number) as [number, number]) : null);
/** Pictures live outside the heap. They are freed after a collection, once the process has a free moment. */
export const tidyUp = async () => { (globalThis as { gc?: () => void }).gc?.(); await new Promise((ok) => setImmediate(ok)); };
export const report = (v: unknown) => process.send!(v as object, () => process.exit(0));
