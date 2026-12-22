/** Catalogue of procedural 3D assets. Geometry lives in lib/three/build.ts so this list stays light. */
export const MODEL_KINDS = ['Objects', 'Glass', 'Abstract', 'Device mockups', 'Backgrounds'] as const;
export const MODELS = [
  { id: 'coin-stack', name: 'Coin stack', kind: 'Objects', color: '#F5A524', color2: '#FFD35C', material: 'ceramic' }, { id: 'gift-box', name: 'Gift box', kind: 'Objects', color: '#625BEE', color2: '#F59EC4', material: 'clay' },
  { id: 'padlock', name: 'Padlock', kind: 'Objects', color: '#12A594', color2: '#D8DCE6', material: 'plastic' }, { id: 'mug', name: 'Mug', kind: 'Objects', color: '#F2553D', color2: '#5B3222', material: 'ceramic' },
  { id: 'rocket', name: 'Rocket', kind: 'Objects', color: '#F4F4F7', color2: '#F2553D', material: 'plastic' }, { id: 'chat-bubbles', name: 'Chat bubbles', kind: 'Objects', color: '#2F7BFF', color2: '#B8E45C', material: 'clay' },
  { id: 'glass-orb', name: 'Glass orb', kind: 'Glass', color: '#9C97FF', color2: '#F2553D', material: 'glass' }, { id: 'glass-capsules', name: 'Glass capsules', kind: 'Glass', color: '#7FD4FF', color2: '#F59EC4', material: 'glass' }, { id: 'glass-ring', name: 'Glass ring', kind: 'Glass', color: '#8FF0D6', color2: '#625BEE', material: 'glass' },
  { id: 'knot', name: 'Knot', kind: 'Abstract', color: '#E5489B', color2: '#8C7BFF', material: 'plastic' }, { id: 'disc-tower', name: 'Disc tower', kind: 'Abstract', color: '#625BEE', color2: '#FFC24B', material: 'clay' }, { id: 'helix', name: 'Helix', kind: 'Abstract', color: '#12A594', color2: '#B8E45C', material: 'ceramic' }, { id: 'soft-blob', name: 'Soft blob', kind: 'Abstract', color: '#FF8C6B', color2: '#F59EC4', material: 'ceramic' },
  { id: 'phone', name: 'Phone', kind: 'Device mockups', color: '#2A2B31', color2: '#625BEE', material: 'metal' }, { id: 'laptop', name: 'Laptop', kind: 'Device mockups', color: '#C9CDD6', color2: '#2F7BFF', material: 'metal' }, { id: 'tablet', name: 'Tablet', kind: 'Device mockups', color: '#D9DBE2', color2: '#12A594', material: 'metal' },
  { id: 'arch-stage', name: 'Arch stage', kind: 'Backgrounds', color: '#A9A2FF', color2: '#DEDBFF', material: 'clay' }, { id: 'step-podium', name: 'Step podium', kind: 'Backgrounds', color: '#FFB29E', color2: '#FFE0D3', material: 'clay' },
] as const;
export type ModelId = (typeof MODELS)[number]['id'];
export const MATERIALS = ['clay', 'plastic', 'ceramic', 'metal', 'glass'] as const;
export type Finish = (typeof MATERIALS)[number];
export const MODEL_MAP = new Map<string, (typeof MODELS)[number]>(MODELS.map((m) => [m.id, m]));
