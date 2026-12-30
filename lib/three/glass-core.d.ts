import type { Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
/** A distance field and its box. */
export interface Form { d(x: number, y: number, z: number): number; b: number[] }
export interface Part { kind: 'body' | 'clear' | 'trim' | 'emblem'; f: Form }
export type Make = (kit: { parts: Part[] }) => void;
export interface Measure { emblem: number; seen: number; box: [number, number, number, number] }
export interface Studio {
  gl: WebGLRenderer; scene: Scene; cam: PerspectiveCamera;
  build(make: Make, fine?: number): Group;
  measure(make: Make, px?: number): Measure;
  /** Draws one icon at px by px on a clear background, or on the given color, and returns the canvas. */
  draw(make: Make, px: number, fine?: number, back?: string): HTMLCanvasElement;
  dispose(): void;
}
export function openStudio(canvas: HTMLCanvasElement): Studio;
