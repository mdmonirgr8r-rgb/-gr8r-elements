'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, app, fail } from '@/lib/client/app';
import { create, drafts, ed, type DesignMeta } from '@/lib/client/email';
import { TEMPLATE_META, preview, type TemplateMeta } from '@/lib/email/templates/meta';
import type { EmailDoc } from '@/lib/email/schema';
import { I } from '../../ui';
import { EmailCanvas } from '../canvas';
import '../email.css';
/** Creates a design and opens it. The button that started it shows the wait. */
export function useStart() { const router = useRouter(), [busy, setBusy] = useState(''); return { busy, start: async (o: Parameters<typeof create>[0], key = 'new', ask?: { prompt: string; versions: number }) => { if (busy) return; setBusy(key); try { const id = await create(o); if (ask) { sessionStorage.setItem(`gr8r.ask.${id}`, JSON.stringify(ask)); ed.set({ right: 'ai', small: 'right' }); } else ed.set({ right: 'design', small: 'canvas' }); router.push(`/marketing/editor/${id}`); } catch (e) { fail(e); setBusy(''); } } }; }
export const metaOf = (id: string | null) => TEMPLATE_META.find((t) => t.id === id);
export const useIsPro = () => app.use((s) => s.user?.plan === 'pro');
const docs = new Map<string, EmailDoc>();
/** A picture of a design, drawn from its document once it scrolls into view. */
export function DesignThumb({ d }: { d: DesignMeta }) {
  const box = useRef<HTMLSpanElement>(null), key = `${d.id}:${d.updatedAt}`, [doc, setDoc] = useState<EmailDoc | null>(docs.get(key) ?? null), [w, setW] = useState(0);
  useEffect(() => { const el = box.current!; setW(el.clientWidth); const r = new ResizeObserver(() => setW(el.clientWidth)); r.observe(el); if (docs.has(key)) { setDoc(docs.get(key)!); return () => r.disconnect(); } const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const put = (x: EmailDoc) => { docs.set(key, x); setDoc(x); }; if (d.local) { const l = drafts().find((x) => x.id === d.id); if (l) put(l.doc); } else api<{ design: { doc: EmailDoc } }>(`email/designs/${d.id}`).then((r) => put(r.design.doc), () => { /* the card still works without a picture */ }); }, { rootMargin: '200px' }); o.observe(el); return () => { o.disconnect(); r.disconnect(); }; }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = doc && w ? w / (doc.theme.width + 40) : 1; return <span ref={box} aria-hidden className="block aspect-[4/5] overflow-hidden bg-subtle" style={{ background: doc?.theme.colors.canvas }}>{doc && w > 0 && <span inert className="pointer-events-none block" style={{ zoom: k, width: doc.theme.width + 40 } as never}><EmailCanvas doc={doc} /></span>}</span>;
}
export function TemplateCard({ t, onOpen }: { t: TemplateMeta; onOpen: () => void }) { const pro = useIsPro(); return <button className="group block w-full text-left" onClick={onOpen}><span className="em-peek relative block aspect-[4/5] overflow-hidden rounded-lg border border-line" style={{ background: t.bg }}><img src={preview(t.id)} alt="" loading="lazy" className="block w-full" />{t.pro && <span className={`absolute top-2 right-2 flex h-6 items-center gap-1 rounded-md px-1.5 text-2xs font-medium ${pro ? 'bg-white text-ink' : 'bg-ink text-white'}`}>{!pro && <I n="lock" size={11} />}Premium</span>}</span><span className="mt-2 block truncate text-sm font-medium">{t.name}</span><span className="block truncate text-xs text-muted">{t.category}{t.pro ? '' : ', free'}</span></button>; }
export const SignIn = ({ children }: { children: ReactNode }) => <div className="rounded-lg border border-line bg-raised p-6"><p className="max-w-[60ch] text-sm">{children}</p><Link href="/signin" className="btn btn-dark mt-4">Sign in</Link></div>;
