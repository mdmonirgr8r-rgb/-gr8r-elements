'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api, app, fail, toast } from '@/lib/client/app';
import { commit, ed, edit, endStep, rename, saveNow, set, setTheme, ui, undo } from '@/lib/client/email';
import { library, toggleFavorite } from '@/lib/client/email-library';
import { BUTTONS } from '@/lib/email/looks';
import { allBlocks, freshDoc } from '@/lib/email/ops';
import { TOKEN_NAMES, TOKENS, type BlockOf, type EmailDoc } from '@/lib/email/schema';
import { facets, FEATURED } from '@/lib/email/templates/facets';
import { CATEGORIES, preview, TEMPLATE_META, type TemplateMeta } from '@/lib/email/templates/meta';
import { I, Segmented } from '../ui';
import { AiPanel } from './ai';
import { BrandApply } from './brand-apply';
import { HexRow } from './color';
import { FontRow, Group, Num } from './fields';
import { ImagePicker } from './images';
import { Looks, Weight } from './inspector';
import { AssetsPanel, BlocksPanel, LayersPanel } from './panels';
export const TOOLS = [['templates', 'Templates', 'template'], ['blocks', 'Blocks', 'plus'], ['layers', 'Layers', 'layers'], ['assets', 'Assets', 'image'], ['brand', 'Brand kit', 'palette'], ['ai', 'AI Assistant', 'ai-sparkle']] as const;
export type ToolId = (typeof TOOLS)[number][0];
/** Opens a tool, or closes it when it is already open. The assistant lives on one side at a time. */
export function openTool(v: ToolId) { const s = ed.get(), wide = matchMedia('(min-width:1024px)').matches, shown = s.left === v && (wide ? ui.get().leftOpen : s.small === 'left'); ed.set({ left: v, small: wide ? s.small : shown ? 'canvas' : 'left', ...(v === 'ai' && s.right === 'ai' ? { right: 'design' as const } : {}) }); if (wide) ui.set({ leftOpen: !shown }); }
export function ToolPanel({ onClose }: { onClose: () => void }) {
  const v = ed.use((s) => s.left), name = TOOLS.find((t) => t[0] === v)![1];
  return <><div className="flex h-10 shrink-0 items-center justify-between border-b border-line pr-1.5 pl-3"><h2 className="text-xs font-semibold">{name}</h2><button className="btn btn-ghost btn-icon !h-7 !w-7" aria-label={`Close ${name}`} title="Close panel" onClick={onClose}><I n="close" size={12} /></button></div>{v === 'ai' ? <AiPanel /> : <div key={v} className="em-pane min-h-0 flex-1 overflow-y-auto">{v === 'templates' ? <TemplatesPanel /> : v === 'blocks' ? <BlocksPanel /> : v === 'layers' ? <LayersPanel /> : v === 'assets' ? <AssetsPanel /> : <BrandPanel />}</div>}</>;
}
/** The marketplace, inside the editor. A template replaces what is on the canvas in one undo step, and the email before it is kept as a version. */
function TemplatesPanel() {
  const pro = app.use((s) => s.user?.plan === 'pro'), favs = library.use((s) => s.favorites), [q, setQ] = useState(''), [cat, setCat] = useState(''), [tier, setTier] = useState<'all' | 'free' | 'pro' | 'saved'>('all'), [busy, setBusy] = useState('');
  const list = useMemo(() => TEMPLATE_META.filter((t) => (!cat || t.category === cat) && (tier === 'all' || (tier === 'saved' ? favs.includes(t.id) : t.pro === (tier === 'pro'))) && (!q || q.toLowerCase().split(/\s+/).every((w) => `${t.name} ${t.category} ${t.tags.join(' ')} ${t.note} ${Object.values(facets(t)).join(' ')}`.toLowerCase().includes(w)))).sort((a, b) => +FEATURED.includes(b.id) - +FEATURED.includes(a.id)), [q, cat, tier, favs]);
  const use = async (t: TemplateMeta) => {
    if (busy) return; setBusy(t.id); const id = ed.get().design!.id;
    try {
      const { doc } = await api<{ doc: EmailDoc }>(`email/templates/${t.id}`), d = ed.get().design!, had = ed.get().doc!.sections.length > 0; if (d.id !== id) return;
      if (had && !d.local && !(await saveNow(`Before ${t.name}`))) return; const next = freshDoc(doc); endStep(); commit(next, { sel: next.sections[0] ? [next.sections[0].id] : [] }); if (d.name === 'Untitled email') rename(t.name);
      ed.set({ right: 'design', small: 'canvas' }); document.getElementById('em-scroll')?.scrollTo({ top: 0 }); requestAnimationFrame(() => dispatchEvent(new Event('em-fit'))); toast(`${t.name} is on the canvas`, 'plain', had ? { label: 'Undo', run: undo } : undefined);
    } catch (e) { fail(e); } finally { setBusy(''); }
  };
  return <div className="p-3"><input aria-label="Search templates" className="field !h-8" placeholder="Search 50 templates" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Category" className="field mt-2 !h-8 !px-2 !text-xs" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select><Segmented label="Plan" className="mt-2 [&_button]:!px-1" value={tier} options={[['all', 'All'], ['free', 'Free'], ['pro', 'Premium'], ['saved', 'Saved']]} onChange={setTier} />
    <ul className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-4">{list.map((t) => { const locked = t.pro && !pro, fav = favs.includes(t.id); return <li key={t.id} className="group relative min-w-0"><div className="em-peek relative aspect-[4/5] overflow-hidden rounded-md" style={{ background: t.bg }}><img src={preview(t.id)} alt="" loading="lazy" className="block w-full" /></div><button className={`absolute top-1 right-1 grid h-6 w-6 place-items-center rounded bg-white text-[#191919] shadow ${fav ? '' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`} aria-pressed={fav} aria-label={`${fav ? 'Remove' : 'Save'} ${t.name}`} onClick={() => toggleFavorite(t.id)}><I n="heart" size={12} style={fav ? 'fill' : 'outline'} color={fav ? '#fe370b' : undefined} /></button>
      <p className="mt-1.5 truncate text-xs font-medium" title={t.name}>{t.name}</p><div className="mt-1 flex items-center justify-between"><span className="text-2xs text-muted">{t.pro ? 'Premium' : 'Free'}</span>{locked ? <Link href="/pro" className="btn btn-line !h-6 !gap-1 !rounded !px-1.5 !text-2xs" aria-label={`Unlock ${t.name}`}><I n="lock" size={10} />Unlock</Link> : <button className="btn btn-line !h-6 !rounded !px-2 !text-2xs" disabled={!!busy} aria-label={`Use ${t.name}`} onClick={() => void use(t)}>{busy === t.id ? 'Loading' : 'Use'}</button>}</div></li>; })}</ul>{!list.length && <p className="mt-2 text-xs text-muted">{tier === 'saved' && !favs.length ? 'Nothing saved yet. Use the heart on a template.' : 'No template matches.'}</p>}</div>;
}
/** Brand and style of the whole email, in one place. */
function BrandPanel() {
  const doc = ed.use((s) => s.doc)!, t = doc.theme, logos = allBlocks(doc).filter((b): b is BlockOf<'logo'> => b.type === 'logo'), buttons = allBlocks(doc).filter((b) => b.type === 'button' && b.kind !== 'link').length;
  const each = (type: 'logo' | 'button', p: Record<string, unknown>) => edit((d) => ({ ...d, sections: d.sections.map((s) => ({ ...s, cols: s.cols.map((c) => ({ ...c, blocks: c.blocks.map((b) => (b.type === type && !(b.type === 'button' && b.kind === 'link') ? JSON.parse(JSON.stringify({ ...b, ...p })) : b)) })) })) }));
  return <><Group title="Your kits"><BrandApply /><Link href="/marketing/brand" className="text-xs text-muted underline">Edit kits or import from a website</Link></Group><Group title="Design styles"><Looks doc={doc} /></Group>
    <Group title="Colors">{TOKENS.map((k) => <HexRow key={k} label={k === 'paper' ? 'Background' : TOKEN_NAMES[k]} value={t.colors[k]} under={k === 'paper' ? t.colors.canvas : t.colors.paper} onChange={(v) => setTheme({ colors: { ...t.colors, [k]: v } }, `c-${k}`)} />)}</Group>
    <Group title="Typography"><FontRow label="Headings" value={t.heading} onChange={(v) => v && setTheme({ heading: v })} /><FontRow label="Body" value={t.body} onChange={(v) => v && setTheme({ body: v })} /><Num label="Body size" value={t.size} min={12} max={24} onChange={(size) => setTheme({ size }, 'size')} /><Weight value={t.weight ?? 600} onChange={(weight) => setTheme({ weight })} /></Group>
    <Group title="Logo">{logos.length ? <>{logos[0].src && <img src={logos[0].src} alt="Current logo" className="checker max-h-16 max-w-full rounded-md object-contain p-2" />}<ImagePicker label={logos[0].src ? 'Replace logo everywhere' : 'Use a logo image'} onPick={(i) => (logos.length === 1 ? set(logos[0].id, { src: i.src }) : each('logo', { src: i.src }))} /></> : <p className="hint">This email has no logo block. Add one from Blocks.</p>}</Group>
    <Group title="Buttons"><Num label="Corners" value={t.radius} max={60} onChange={(radius) => setTheme({ radius }, 'radius')} /><div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Style for all buttons">{BUTTONS.map((x) => <button key={x.id} disabled={!buttons} className="btn btn-line !h-8 !px-1 !text-2xs" onClick={() => each('button', { ...x.set, ...('radius' in x.set ? { corners: undefined } : {}) })}>{x.name}</button>)}</div><p className="hint">{buttons ? `A style changes ${buttons === 1 ? 'the button' : `all ${buttons} buttons`}.` : 'This email has no buttons yet.'}</p></Group></>;
}
/** On phones the tools sit in a bar at the bottom and open as a drawer. */
export function useSmall() { const [s, setS] = useState(false); useEffect(() => { const m = matchMedia('(max-width:1023px)'), f = () => setS(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return s; }
