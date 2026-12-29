'use client';
import { createStore } from '@/lib/client/store';
import manifest from './manifest.json';
export type SoundEvent = 'click' | 'select' | 'deselect' | 'copy' | 'download' | 'collection' | 'favorite' | 'animation' | 'export';
export const PACKS = ['soft', 'minimal', 'digital', 'glass', 'studio'] as const;
export type Pack = (typeof PACKS)[number];
/** An icon sounds when it is pressed. Everything else is there for those who want it and starts off. */
const DEFAULTS = { on: true, volume: 0.6, icons: true, hover: false, click: false, selection: false, export: false, animation: false, pack: 'soft' as Pack };
export const soundSettings = createStore({ ...DEFAULTS, status: 'idle' as 'idle' | 'ready' | 'blocked' }, { key: 'gr8r.sound', keys: ['on', 'volume', 'icons', 'hover', 'click', 'selection', 'export', 'animation', 'pack'] });
const GROUP: Record<SoundEvent, 'click' | 'selection' | 'export' | 'animation'> = { click: 'click', select: 'selection', deselect: 'selection', copy: 'export', download: 'export', export: 'export', collection: 'selection', favorite: 'selection', animation: 'animation' };
export interface Voice { profileId: string; rate: number; accent?: string }
/** When a motion does its deed: `hit` for the object, `accent` for the status that answers it. */
interface Beat { duration: number; delay: number; hit?: number; accent?: number }
const TIMES = manifest.hover as unknown as Record<string, [number, number]>;
const HOVER_DELAY = 55, HOVER_COOLDOWN = 110;
/**
 * One AudioContext, created only inside a user gesture. Interaction sounds come from one sprite per pack,
 * icon sounds load one by one, on first use. One icon is heard at a time, so sounds never pile up.
 */
class SoundManager {
  private ctx: AudioContext | null = null; private master: GainNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>(); private bytes = new Map<string, Promise<ArrayBuffer>>(); private voices: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  private timer = 0; private lastHover = 0; private lastEvent = 0; private armed = false; private ticket = 0;
  private ext = () => (new Audio().canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'mp3');
  /** After a reload with sound left on, wait for the first real gesture before touching audio. */
  arm() { if (this.armed) return; this.armed = true; const go = () => { if (!soundSettings.get().on) return; this.unlock().then((ok) => { if (ok) for (const e of ['pointerdown', 'keydown'] as const) removeEventListener(e, go, true); }); }; for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, go, true); }
  async unlock(): Promise<boolean> {
    try {
      if (!this.ctx) { this.ctx = new AudioContext({ latencyHint: 'interactive' }); this.master = this.ctx.createGain(); const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; this.master.connect(comp).connect(this.ctx.destination); }
      if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 800))]);
      const ok = (this.ctx.state as string) === 'running', status = ok ? 'ready' : 'blocked'; if (soundSettings.get().status !== status) soundSettings.set({ status });
      if (ok) { this.applyVolume(); const s = soundSettings.get(); if (s.click || s.selection || s.export || s.animation) void this.load(`packs/${s.pack}`).catch(() => {}); }
      return ok;
    } catch { soundSettings.set({ status: 'blocked' }); return false; }
  }
  applyVolume() { const s = soundSettings.get(); if (this.ctx && this.master) this.master.gain.setTargetAtTime(s.on ? s.volume ** 1.6 : 0, this.ctx.currentTime, 0.012); }
  private fetch(name: string) { let b = this.bytes.get(name); if (!b) { b = fetch(`/sounds/${name}.${this.ext()}`).then((r) => { if (!r.ok) throw new Error(`Sound ${name} missing`); return r.arrayBuffer(); }); this.bytes.set(name, b); b.catch(() => this.bytes.delete(name)); } return b; }
  private load(name: string) { let b = this.buffers.get(name); if (!b) { b = this.fetch(name).then((a) => this.ctx!.decodeAudioData(a.slice(0))); this.buffers.set(name, b); b.catch(() => this.buffers.delete(name)); } return b; }
  /** Explicit previews have their own output, so they work while sound is off and never switch it on. */
  private direct: GainNode | null = null;
  private start(buf: AudioBuffer, at = 0, ms?: number, rate = 1, out: AudioNode = this.master!, wait = 0) { const src = this.ctx!.createBufferSource(), gain = this.ctx!.createGain(); src.buffer = buf; src.playbackRate.value = rate; src.connect(gain).connect(out); const when = wait ? this.ctx!.currentTime + wait / 1000 : 0; ms ? src.start(when, at / 1000, ms / 1000) : src.start(when); return { src, gain }; }
  private live() { return !!this.ctx && this.ctx.state === 'running' && soundSettings.get().on; }
  async play(ev: SoundEvent, force = false) {
    const s = soundSettings.get(); if (!this.live() || (!force && !s[GROUP[ev]])) return;
    const now = performance.now(); if (now - this.lastEvent < 40) return; this.lastEvent = now;
    try { const buf = await this.load(`packs/${s.pack}`), [at, ms] = (manifest.packs[s.pack] as unknown as Record<string, [number, number]>)[ev]; if (this.live()) this.start(buf, at, ms); } catch { /* a missing sound never blocks the action it decorates */ }
  }
  /** Pointer hover only. Debounced, rate-limited, one voice. */
  hover(name: string | Voice) {
    const v = typeof name === 'string' ? { profileId: name, rate: 1 } : name;
    clearTimeout(this.timer); if (!this.live() || !soundSettings.get().hover) return;
    this.timer = window.setTimeout(async () => {
      const now = performance.now(); if (now - this.lastHover < HOVER_COOLDOWN) return; this.lastHover = now; const mine = ++this.ticket;
      try { const buf = await this.load(`hover/${v.profileId}`), late = this.ticket !== mine; if (!this.live() || late) return; this.hush(); const one = this.start(buf, 0, undefined, v.rate); one.gain.gain.value = 0.7; this.voices = [one]; } catch { /* silent */ }
    }, HOVER_DELAY);
  }
  leave() { clearTimeout(this.timer); }
  /** Fetches a sound as the finger goes down, so it is there when the finger lifts. */
  ready(v: Voice) { const s = soundSettings.get(); if (s.on && s.icons) for (const n of [v.profileId, v.accent]) if (n) this.fetch(`hover/${n}`).catch(() => {}); }
  /** Pressing an icon plays the icon. With a motion, the sound lands when the drawing does; `began` is when that motion started. */
  async tap(v: Voice, beat?: Beat, began = performance.now()) { clearTimeout(this.timer); const s = soundSettings.get(); if (!s.on || !s.icons) return false; try { return (await this.unlock()) && this.live() ? await this.speak(v, this.master!, beat, began) : false; } catch { return false; /* a missing sound never blocks the action it decorates */ } }
  async preview(v: Voice, beat?: Beat, began = performance.now()) { clearTimeout(this.timer); if (!(await this.unlock())) return false; this.direct ??= (() => { const g = this.ctx!.createGain(); g.connect(this.ctx!.destination); return g; })(); this.direct.gain.value = Math.max(.15, soundSettings.get().volume ** 1.6); await this.speak(v, this.direct, beat, began); return true; }
  private async speak(v: Voice, out: AudioNode, beat: Beat | undefined, began: number) {
    const mine = ++this.ticket, [own, status] = await Promise.all([this.load(`hover/${v.profileId}`), v.accent ? this.load(`hover/${v.accent}`) : null]); if (this.ticket !== mine) return false;
    const gone = performance.now() - began, at = (part = 0, name: string, rate: number) => (beat ? Math.max(0, beat.delay + part * beat.duration - (TIMES[name]?.[1] ?? 0) / rate - gone) : 0), first = at(beat?.hit, v.profileId, v.rate);
    this.hush(); this.voices = [this.start(own, 0, undefined, v.rate, out, first)];
    if (status) { const two = this.start(status, 0, undefined, 1, out, Math.max(first + 90, beat ? at(beat.accent ?? .6, v.accent!, 1) : 180)); two.gain.gain.value = .38; this.voices.push(two); }
    return true;
  }
  private hush() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const { src, gain } of this.voices) { gain.gain.setTargetAtTime(0, t, 0.015); src.stop(t + 0.08); } this.voices = []; }
  async enable() { soundSettings.set({ on: true }); const ok = await this.unlock(); if (ok) await this.play('select', true); return ok; }
  disable() { soundSettings.set({ on: false }); this.applyVolume(); this.ticket++; this.hush(); clearTimeout(this.timer); }
  reset() { soundSettings.set({ ...DEFAULTS }); this.applyVolume(); }
}
export const sound = new SoundManager();
