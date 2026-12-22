'use client';
import { createStore } from '@/lib/client/store';
import manifest from './manifest.json';
export type SoundEvent = 'click' | 'select' | 'deselect' | 'copy' | 'download' | 'collection' | 'favorite' | 'animation' | 'export';
export const PACKS = ['soft', 'minimal', 'digital', 'glass', 'studio'] as const;
export type Pack = (typeof PACKS)[number];
const DEFAULTS = { on: false, volume: 0.6, hover: true, click: true, selection: true, export: true, animation: true, pack: 'soft' as Pack };
export const soundSettings = createStore({ ...DEFAULTS, status: 'idle' as 'idle' | 'ready' | 'blocked' }, { key: 'lumora.sound', keys: ['on', 'volume', 'hover', 'click', 'selection', 'export', 'animation', 'pack'] });
const GROUP: Record<SoundEvent, 'click' | 'selection' | 'export' | 'animation'> = { click: 'click', select: 'selection', deselect: 'selection', copy: 'export', download: 'export', export: 'export', collection: 'selection', favorite: 'selection', animation: 'animation' };
export interface Voice { profileId: string; rate: number }
const HOVER_DELAY = 55, HOVER_COOLDOWN = 110;
/**
 * One AudioContext, created only inside a user gesture. Interaction sounds come from one sprite per pack,
 * hover sounds load individually on first use. A single hover voice is kept so sounds never pile up.
 */
class SoundManager {
  private ctx: AudioContext | null = null; private master: GainNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>(); private voice: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private timer = 0; private lastHover = 0; private lastEvent = 0; private armed = false; private ticket = 0;
  private ext = () => (new Audio().canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'mp3');
  /** After a reload with sound left on, wait for the first real gesture before touching audio. */
  arm() { if (this.armed) return; this.armed = true; const go = () => { if (!soundSettings.get().on) return; this.unlock().then((ok) => { if (ok) for (const e of ['pointerdown', 'keydown'] as const) removeEventListener(e, go, true); }); }; for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, go, true); }
  async unlock(): Promise<boolean> {
    try {
      if (!this.ctx) { this.ctx = new AudioContext({ latencyHint: 'interactive' }); this.master = this.ctx.createGain(); const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; this.master.connect(comp).connect(this.ctx.destination); }
      if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 800))]);
      const ok = (this.ctx.state as string) === 'running'; soundSettings.set({ status: ok ? 'ready' : 'blocked' });
      if (ok) { this.applyVolume(); void this.load(`packs/${soundSettings.get().pack}`).catch(() => {}); }
      return ok;
    } catch { soundSettings.set({ status: 'blocked' }); return false; }
  }
  applyVolume() { const s = soundSettings.get(); if (this.ctx && this.master) this.master.gain.setTargetAtTime(s.on ? s.volume ** 1.6 : 0, this.ctx.currentTime, 0.012); }
  private load(name: string) { let b = this.buffers.get(name); if (!b) { b = fetch(`/sounds/${name}.${this.ext()}`).then((r) => { if (!r.ok) throw new Error(`Sound ${name} missing`); return r.arrayBuffer(); }).then((a) => this.ctx!.decodeAudioData(a)); this.buffers.set(name, b); b.catch(() => this.buffers.delete(name)); } return b; }
  /** Explicit previews have their own output, so they work while sound is off and never switch it on. */
  private direct: GainNode | null = null;
  private start(buf: AudioBuffer, at = 0, ms?: number, rate = 1, out: AudioNode = this.master!) { const src = this.ctx!.createBufferSource(), gain = this.ctx!.createGain(); src.buffer = buf; src.playbackRate.value = rate; src.connect(gain).connect(out); ms ? src.start(0, at / 1000, ms / 1000) : src.start(); return { src, gain }; }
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
      try { const buf = await this.load(`hover/${v.profileId}`), late = this.ticket !== mine; if (!this.live() || late) return; this.stopHover(); this.voice = this.start(buf, 0, undefined, v.rate); this.voice.gain.gain.value = 0.7; } catch { /* silent */ }
    }, HOVER_DELAY);
  }
  leave() { clearTimeout(this.timer); }
  /** Opening an icon plays the icon, not a generic click. */
  async tap(v: Voice) { clearTimeout(this.timer); if (!this.live() || !soundSettings.get().click) return; const mine = ++this.ticket; try { const b = await this.load(`hover/${v.profileId}`); if (!this.live() || this.ticket !== mine) return; this.stopHover(); this.voice = this.start(b, 0, undefined, v.rate); } catch { /* silent */ } }
  private stopHover() { if (!this.voice || !this.ctx) return; const { src, gain } = this.voice; gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015); src.stop(this.ctx.currentTime + 0.08); this.voice = null; }
  async preview(v: Voice) { clearTimeout(this.timer); const mine = ++this.ticket; if (!(await this.unlock())) return false; const b = await this.load(`hover/${v.profileId}`); if (this.ticket !== mine) return true; this.direct ??= (() => { const g = this.ctx!.createGain(); g.connect(this.ctx!.destination); return g; })(); this.direct.gain.value = Math.max(.15, soundSettings.get().volume ** 1.6); this.stopHover(); this.voice = this.start(b, 0, undefined, v.rate, this.direct); return true; }
  async enable() { soundSettings.set({ on: true }); const ok = await this.unlock(); if (ok) await this.play('select', true); return ok; }
  disable() { soundSettings.set({ on: false }); this.applyVolume(); clearTimeout(this.timer); }
  reset() { soundSettings.set({ ...DEFAULTS }); this.applyVolume(); }
}
export const sound = new SoundManager();
