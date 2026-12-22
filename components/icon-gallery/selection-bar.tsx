'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { RenderOptions } from '@gr8rstudio/core';
import { clearSelection, glyphs, selection } from '@/lib/client/selection';
import { copyMany } from '@/lib/export';
import { ExportDialog } from '../export/export-dialog';
import { CollectMenu } from '../library/marks';
import { I } from '../ui';
export function SelectionBar({ o, visible }: { o: RenderOptions; visible: string[] }) {
  const ids = selection.use((s) => s.ids), on = selection.use((s) => s.on), [open, setOpen] = useState(false), router = useRouter(), list = glyphs(ids);
  if (!on) return null;
  const all = visible.length > 0 && visible.every((v) => ids.includes(v));
  return <><div role="toolbar" aria-label="Selection" className="toast flex shrink-0 flex-wrap items-center gap-1.5 border-t border-line bg-canvas px-3 py-2"><span className="mr-1 text-sm font-medium tabular-nums" aria-live="polite">{ids.length ? `${ids.length} selected` : 'Click icons to select. Shift-click selects a range.'}</span><button className="btn btn-ghost btn-sm" onClick={() => selection.set({ ids: all ? ids.filter((i) => !visible.includes(i)) : [...new Set([...ids, ...visible])] })}>{all ? 'Deselect results' : `Select all ${visible.length}`}</button><span className="flex-1" />
    {ids.length > 0 && <><button className="btn btn-line btn-sm" onClick={() => copyMany(list, o)}><I n="copy" />Copy sprite</button><div className="[&_.menu]:top-auto [&_.menu]:bottom-full [&_.menu]:mb-1.5"><CollectMenu items={ids.map((id) => ({ kind: 'icon', id }))} /></div><button className="btn btn-line btn-sm" onClick={() => router.push(`/studio/${ids[0]}?style=${o.style}&with=${ids.slice(1, 60).join(',')}`)}><I n="pen-tool" />Edit together</button><button className="btn btn-dark btn-sm" onClick={() => setOpen(true)}><I n="download" />Export</button></>}
    <button className="btn btn-ghost btn-sm" onClick={clearSelection}>Done</button></div><ExportDialog open={open} onClose={() => setOpen(false)} list={list} options={o} /></>;
}
