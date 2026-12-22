'use client';
import Link from 'next/link';
import { useState } from 'react';
import { look, lookOptions, type Ref } from '@/lib/client/app';
import { ExportDialog } from '../export/export-dialog';
import { ItemCard } from '../library/thumb';
import { Logo } from '../layout/sidebar';
import { I, PageHead, Toasts } from '../ui';
import { iconsOf } from './collections';
export function Shared({ name, items }: { name: string; items: Ref[] }) { const l = look.use((s) => s), [open, setOpen] = useState(false), icons = iconsOf(items); return <div className="mx-auto max-w-[1080px] px-4 py-6 sm:px-8"><Link href="/" className="mb-10 inline-flex items-center gap-2.5 text-[15px] font-semibold"><Logo />Gr8r Elements</Link><main><PageHead title={name} note={`A shared collection with ${items.length} ${items.length === 1 ? 'item' : 'items'}.`}>{icons.length > 0 && <button className="btn btn-dark" onClick={() => setOpen(true)}><I n="download" />Export icons</button>}</PageHead><div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">{items.map((i) => <ItemCard key={i.kind + i.id} item={i} o={lookOptions(l)} />)}</div></main><ExportDialog open={open} onClose={() => setOpen(false)} list={icons} options={lookOptions(l)} name={name} /><Toasts /></div>; }
