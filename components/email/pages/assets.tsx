'use client';
import { useState } from 'react';
import { copyText } from '@/lib/export';
import { mk } from '@/lib/email/presets';
import { wrap } from '@/lib/email/ops';
import { blankDoc } from '@/lib/email/schema';
import { Modal, PageHead } from '../../ui';
import { ImageSources, type Picked } from '../images';
import { useStart } from './shared';
import '../email.css';
/** The same library as in the editor, with room to look around and to manage uploads. */
export function Assets() {
  const [p, setP] = useState<Picked | null>(null), { busy, start } = useStart(), full = (s: string) => (s.startsWith('/') ? `${location.origin}${s}` : s);
  return <><PageHead title="Assets" note="Pictures, icons, illustrations, logos and GIFs for your emails. Everything here is also in the editor, under Assets." /><ImageSources onPick={setP} />
    <Modal open={!!p} onClose={() => setP(null)} title={p?.alt || 'Image'}>{p && <><div className="checker grid h-[240px] place-items-center rounded-lg"><img src={p.src} alt={p.alt ?? ''} className="max-h-[220px] max-w-[92%]" style={{ width: p.w }} /></div><div className="mt-4 flex gap-2"><button className="btn btn-line flex-1" onClick={() => copyText(full(p.src), 'Address copied')}>Copy address</button><button className="btn btn-dark flex-1" disabled={!!busy} onClick={() => start({ doc: { ...blankDoc(), sections: [{ ...wrap([mk('image', { src: p.src, alt: p.alt ?? '', ratio: p.ratio, w: p.w })]), name: 'Image', pad: [32, 40, 32, 40] }] } })}>Use in a new email</button></div></>}</Modal></>;
}
