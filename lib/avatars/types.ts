/** The avatar library. An avatar is a drawing and a face. The face, its states and all movement come from one rig, so a new avatar needs only its drawing. */
export const STATES = ['idle', 'thinking', 'working', 'processing', 'success', 'error', 'sleeping'] as const;
export type AvatarState = (typeof STATES)[number];
export const STATE_NAME: Record<AvatarState, string> = { idle: 'Idle', thinking: 'Thinking', working: 'Working', processing: 'Processing', success: 'Success', error: 'Error', sleeping: 'Sleeping' };
export const PACKS = { solid: '3D Characters', isometric: 'Isometric Characters', bots: 'AI Bots & Agents', robots: 'Robots & Droids', abstract: 'Abstract Characters', geometric: 'Geometric Avatars', pixel: 'Pixel & Retro Characters', illustrated: 'Minimal & Illustrated' } as const;
export type Pack = keyof typeof PACKS;
export const TYPES = ['Agent', 'Robot', 'Creature', 'Animal', 'Object', 'Man', 'Shape'] as const;
export type CharacterType = (typeof TYPES)[number];
export type EyeKind = 'dot' | 'big' | 'led' | 'bar' | 'ring' | 'one' | 'pixel' | 'ball';
/** How an avatar carries itself. Every temper breathes, looks around and celebrates in its own way. */
export const TEMPERS = ['calm', 'bouncy', 'heavy', 'floaty', 'jumpy', 'proud', 'wobbly', 'shy'] as const;
export type Temper = (typeof TEMPERS)[number];
export type MouthKind = 'smile' | 'flat' | 'o' | 'grin' | 'none' | 'pixel' | 'pixel-flat' | 'beak' | 'cat' | 'fang' | 'smirk' | 'teeth';
/** What everybody may know about an avatar. No drawing, so the list stays small. */
export interface AvatarMeta { id: string; name: string; pack: Pack; type: CharacterType; note: string; tags: readonly string[]; /** The first one is the main color. */ colors: readonly string[]; added: string; /** Place among the featured ones, from 1. */ featured?: number }
export interface Face { x: number; y: number; gap: number; size: number; eye: EyeKind; color: string; /** Color of closed eyes, on a dark face. */ lid?: string; /** Half closed by a lid of this color. */ skin?: string; /** Height of the eyes against their width. */ tall?: number; /** Eyes that lean: over 0 is fierce, under 0 is gentle. */ lean?: number; /** Eyes with light in them, for the sculpted avatars. */ lit?: boolean; mouth?: { y: number; w: number; kind: MouthKind; color?: string; x?: number }; /** Puts the face on a slanted plane, as an SVG matrix. */ plane?: string; /** Color of brows. */ brow?: string; /** How far the face moves when it looks around. */ reach?: number }
/** `§` in a drawing becomes a name of its own, so many avatars can stand on one page. */
export interface Drawing { back?: string; body: string; front?: string; face: Face; /** Middle and half width of the shadow. */ shadow?: readonly [x: number, y: number, r: number] | null; /** Where signs such as the thinking dots stand. */ sign?: readonly [x: number, y: number]; move?: 'stand' | 'float' }
export interface RenderOptions { state?: AvatarState; animated?: boolean; size?: number; background?: string; /** Rounding of the background, from 0 to 100. */ radius?: number; uid?: string; /** Brings the movement along. Off on pages that already have it. */ styles?: boolean; /** Holds the film at this second. */ at?: number; title?: string; /** Address of a picture, for the avatars that are rendered. */ picture?: (file: string) => string; /** One large picture in place of the thirteen angles. For stills. */ large?: boolean; /** All movements meet again after 7.2 seconds. For films. */ loop?: boolean }
/** Seconds after which a film begins again. */
export const LOOP = 7.2;
