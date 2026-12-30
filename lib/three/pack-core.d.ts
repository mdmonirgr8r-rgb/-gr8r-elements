import type { Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
export type Make = (kit: never) => void;
export interface Studio { gl: WebGLRenderer; scene: Scene; cam: PerspectiveCamera; show(group: Group): { group: Group; size: [number, number]; distance: number }; lock(): void; picture(px: number): HTMLCanvasElement; dispose(): void }
/** '' keeps the materials that the object was made with. */
export type Look = '' | 'satin' | 'clay' | 'metal' | 'glass';
export interface Stage { studio: Studio; reset(): void; /** Shows an object and gives its colors, the one that covers most first. */
  set(make: Make, name: string): string[]; look(finish: Look, hex: string[]): void; spin(on: boolean): void; turn(x: number, y: number): void; image(px: number, type: 'image/png' | 'image/webp', back?: string): Promise<Blob>; glb(): Promise<Blob>; dispose(): void }
export const PALETTE: Record<string, string>;
/** The light and the locked camera, without a preview. */
export function openStudio(canvas: HTMLCanvasElement): Studio;
/** The preview that turns, and the files. Pictures always come from the locked camera. */
export function openStage(canvas: HTMLCanvasElement, frameBox: HTMLElement): Stage;
/** Builds one object. The palette colors it uses are in userData.colors. */
export function build(make: Make, name?: string): Group;
export function drop(group: Group): void;
