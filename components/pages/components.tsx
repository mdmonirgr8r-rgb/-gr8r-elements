'use client';
import { useState } from 'react';
import { GROUPS, SNIPPETS, toReact, type Snippet } from '@/lib/content/components';
import { copyText } from '@/lib/export';
import { track } from '@/lib/client/app';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { AgenticLibrary } from './agentic';
import { Chips, I, PageHead, Segmented } from '../ui';
const frame = (s: Snippet) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>${s.name}</title><style>*{box-sizing:border-box}body{display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;color:#171717;font:14px/1.45 Geist,Inter,system-ui,sans-serif}${s.css}</style><body>${s.html}</body></html>`;
export function Components() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  return <><PageHead title="Components" note="React components for AI agents, and small pieces in plain HTML and CSS. The previews are live, so click them." /><AgenticLibrary /><h2 className="mb-4 text-lg font-semibold tracking-tight">HTML and CSS components</h2><div className="mb-5"><Chips label="Component group" value={group} options={GROUPS} onChange={setGroup} /></div><div className="grid gap-5 lg:grid-cols-2">{SNIPPETS.filter((s) => group === 'All' || s.group === group).map((s) => <Item key={s.id} s={s} />)}</div></>;
}
function Item({ s }: { s: Snippet }) {
  const [tab, setTab] = useState<'preview' | 'html' | 'css' | 'react'>('preview'), code = tab === 'html' ? s.html : tab === 'css' ? s.css : toReact(s);
  return <article id={s.id} className="flex scroll-mt-20 flex-col overflow-hidden rounded-lg border border-line"><header className="flex items-start gap-2 p-3 pb-2"><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{s.name}</h3><p className="hint">{s.note}</p></div><FavoriteButton item={{ kind: 'component', id: s.id }} name={s.name} className="hover:!bg-subtle" /><CollectMenu items={[{ kind: 'component', id: s.id }]} triggerClass="btn btn-ghost btn-icon !h-7 !w-7" trigger={<I n="folder-plus" size={15} />} /></header>
    <div className="flex items-center gap-2 px-3 pb-3"><Segmented label={`${s.name} view`} value={tab} options={[['preview', 'Preview'], ['html', 'HTML'], ['css', 'CSS'], ['react', 'React']]} onChange={setTab} /><button className="btn btn-line btn-sm ml-auto" onClick={async () => { const t = tab === 'preview' ? `${s.html}\n\n<style>\n${s.css}\n</style>\n` : code; if (await copyText(t, `${s.name} copied`)) track('copy', [{ kind: 'component', id: s.id }], tab === 'preview' ? 'html' : tab); }}><I n="copy" />Copy</button></div>
    <div className="border-t border-line" style={{ height: s.height ?? 200 }}>{tab === 'preview' ? <iframe title={`${s.name} preview`} sandbox="allow-forms" loading="lazy" srcDoc={frame(s)} className="h-full w-full bg-white" /> : <pre tabIndex={0} className="h-full overflow-auto bg-raised p-3 font-mono text-xs leading-5">{code}</pre>}</div></article>;
}
