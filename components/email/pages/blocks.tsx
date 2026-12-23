'use client';
import { useEffect, useState } from 'react';
import { api, app, toast } from '@/lib/client/app';
import { data, load, removeItem, type SavedBlock } from '@/lib/client/email-data';
import { freshSection } from '@/lib/email/ops';
import { blankDoc } from '@/lib/email/schema';
import { Empty, I, PageHead } from '../../ui';
import { Ask } from '../dialogs';
import { Mini } from '../panels';
import { SignIn, useStart } from './shared';
export function Blocks() {
  const user = app.use((s) => s.user), ready = app.use((s) => s.ready), l = data.use((s) => s.blocks), [ask, setAsk] = useState<SavedBlock | null>(null), { busy, start } = useStart(); useEffect(() => { if (user) load('blocks', true); }, [user]);
  return <><PageHead title="Saved blocks" note="Headers, footers and sections you use again and again. In the editor they are at the end of Blocks." />{!ready ? null : !user ? <SignIn>Saved blocks live in your account, so they are there in every email and on every device.</SignIn> : !l ? <p className="text-sm text-muted">Loading</p> : !l.length ? <Empty icon="bookmark" title="No saved blocks yet">Right click a section in the editor and choose Save as block.</Empty> :
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{l.map((b) => <li key={b.id}><Mini sections={b.data} w={340} max={260} /><div className="mt-2 flex items-center gap-1"><p className="min-w-0 flex-1 truncate text-sm font-medium">{b.name}</p><button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => start({ name: b.name, doc: { ...blankDoc(), sections: b.data.map(freshSection) } })}>Use in new email</button><button className="btn btn-ghost btn-icon" aria-label={`Rename ${b.name}`} title="Rename" onClick={() => setAsk(b)}><I n="edit" size={14} /></button><button className="btn btn-ghost btn-icon" aria-label={`Delete ${b.name}`} title="Delete" onClick={() => confirm(`Delete “${b.name}”? Emails that already use it keep their copy.`) && removeItem('blocks', b.id, 'Block deleted')}><I n="trash" size={14} /></button></div></li>)}</ul>}
    <Ask open={!!ask} onClose={() => setAsk(null)} title="Rename block" label="Name" action="Rename" value={ask?.name} onDone={async (name) => { await api('email/blocks', 'PATCH', { id: ask!.id, name }); data.set((s) => ({ blocks: s.blocks?.map((x) => (x.id === ask!.id ? { ...x, name } : x)) ?? null })); toast('Renamed', 'plain'); }} /></>;
}
