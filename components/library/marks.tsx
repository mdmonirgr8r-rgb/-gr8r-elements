'use client';
import { useState } from 'react';
import { app, addToCollection, createCollection, fail, toggleFavorite, useFavorite, type Ref } from '@/lib/client/app';
import { I, Popover } from '../ui';
export function FavoriteButton({ item, name, className = '' }: { item: Ref; name: string; className?: string }) { const on = useFavorite(item); return <button className={`grid h-7 w-7 place-items-center rounded-md hover:bg-canvas ${on ? 'text-[#e0412f]' : 'text-muted hover:text-ink'} ${className}`} aria-pressed={on} aria-label={`${on ? 'Remove' : 'Save'} ${name}`} title={on ? 'Remove from saved' : 'Save'} onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleFavorite(item); }}><I n="heart" size={15} style={on ? 'fill' : 'line'} /></button>; }
export function CollectMenu({ items, label = 'Add to collection', triggerClass, trigger }: { items: Ref[]; label?: string; triggerClass?: string; trigger?: React.ReactNode }) {
  const list = app.use((s) => s.collections), [name, setName] = useState('');
  return <Popover label={label} width={240} triggerClass={triggerClass} trigger={trigger ?? <><I n="folder-plus" />Collect</>}>{(close) => <form onSubmit={async (e) => { e.preventDefault(); if (!name.trim()) return; try { await createCollection(name.trim(), items); setName(''); close(); } catch (x) { fail(x); } }}>
    {list.length > 0 && <div className="-mx-1 mb-2 max-h-52 overflow-y-auto">{list.map((c) => <button type="button" key={c.id} className="nav w-full" onClick={() => { addToCollection(c.id, items).catch(fail); close(); }}><I n="folder" /><span className="truncate">{c.name}</span><span className="ml-auto text-xs text-muted">{c.items.length}</span></button>)}</div>}
    <label className="label" htmlFor="new-col">New collection</label><div className="flex gap-1.5"><input id="new-col" className="field h-8" placeholder="Onboarding icons" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /><button className="btn btn-dark btn-sm" disabled={!name.trim()}>Add</button></div></form>}</Popover>;
}
