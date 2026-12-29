'use client';
import { useEffect } from 'react';
import { PACKS, sound, soundSettings, type Pack } from '@/lib/audio/manager';
import { toast } from '@/lib/client/app';
import { I, Popover, Slider, Switch } from '../ui';
const NOTE: Record<Pack, string> = { soft: 'Rounded and warm', minimal: 'Short, dry ticks', digital: 'Quantised triangle', glass: 'Crystalline ring', studio: 'Wooden, tactile' };
const EVENTS = [['click', 'Click'], ['select', 'Select'], ['copy', 'Copy'], ['favorite', 'Save'], ['export', 'Export']] as const;
export function SoundControl() {
  const s = soundSettings.use((x) => x);
  useEffect(() => { sound.arm(); }, []);
  const toggle = async (v: boolean) => { if (!v) return sound.disable(); if (!(await sound.enable())) toast('Your browser is blocking audio. Allow sound for this site, then switch it on again.', 'bad'); };
  const row = (k: 'icons' | 'hover' | 'click' | 'selection' | 'export' | 'animation', l: string) => <Switch label={l} checked={s[k]} disabled={!s.on} onChange={(v) => soundSettings.set({ [k]: v })} />;
  return <Popover label={`Sound settings, sound is ${s.on ? 'on' : 'off'}`} title="Sound" width={300} triggerClass="btn btn-line btn-icon" trigger={<span className={s.on ? 'text-accent' : ''}><I n={s.on ? 'volume' : 'volume-off'} /></span>}>
    <Switch label="Sound" checked={s.on} onChange={toggle} />
    <p className="hint mb-1">{s.on ? 'Press an icon to hear it. Nothing plays by itself.' : 'Off. Your choice is remembered.'}</p>
    {s.on && s.status === 'blocked' && <p role="alert" className="mb-1 text-xs text-bad">The browser is blocking audio. Everything still works silently.</p>}
    <div className="mt-1 border-t border-line pt-2"><Slider label="Volume" value={Math.round(s.volume * 100)} min={0} max={100} unit="%" onChange={(v) => { soundSettings.set({ volume: v / 100 }); sound.applyVolume(); }} onCommit={() => sound.play('click', true)} /></div>
    <fieldset className="mt-2 border-t border-line pt-2.5" disabled={!s.on}><legend className="sr-only">Sound pack</legend><p className="mb-1.5 text-xs text-muted">Sound pack</p><div className="grid gap-0.5">{PACKS.map((p) => <button key={p} role="radio" aria-checked={s.pack === p} className={`flex h-8 items-center gap-2 rounded-md px-2 text-sm disabled:opacity-50 ${s.pack === p ? 'bg-accent-soft font-medium text-ink' : 'hover:bg-subtle'}`} onClick={() => { soundSettings.set({ pack: p }); sound.play('copy', true); }}><span className="capitalize">{p}</span><span className={`ml-auto text-xs font-normal ${s.pack === p ? 'text-ink' : 'text-muted'}`}>{NOTE[p]}</span></button>)}</div>
      <p className="mt-3 mb-1.5 text-xs text-muted">Preview</p><div className="flex flex-wrap gap-1">{EVENTS.map(([e, l]) => <button key={e} className="btn btn-line h-7 px-2 text-xs" disabled={!s.on} onClick={() => sound.play(e, true)}>{l}</button>)}</div></fieldset>
    <div className="mt-3 border-t border-line pt-1.5">{row('icons', 'Icons, when pressed')}{row('hover', 'Icons, on hover')}{row('click', 'Buttons')}{row('selection', 'Selection')}{row('export', 'Copy and export')}{row('animation', 'Animation')}</div>
    <button className="btn btn-line btn-sm mt-2 w-full" onClick={() => { sound.reset(); toast('Sound settings reset', 'plain'); }}>Reset sound settings</button>
  </Popover>;
}
