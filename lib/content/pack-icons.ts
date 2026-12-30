/** The studio icon pack: names and groups only. The models are in lib/three/pack-*.js, so this list stays light. */
export const PACK_GROUPS = ['Business', 'Devices', 'Creative', 'Nature', 'Food and life'] as const;
export type PackGroup = (typeof PACK_GROUPS)[number];
/** key is the model in pack-*.js, id is the item in the library. */
export interface PackIcon { key: string; id: string; name: string; group: PackGroup }
const of = (group: PackGroup, list: [key: string, name: string][]): PackIcon[] => list.map(([key, name]) => ({ key, id: `pack-${key}`, name, group }));
export const PACK: PackIcon[] = [
  ...of('Business', [['wallet', 'Wallet'], ['credit-cards', 'Credit cards'], ['piggy-bank', 'Piggy bank'], ['briefcase', 'Briefcase'], ['growth-chart', 'Growth chart'], ['safe', 'Safe'], ['target', 'Target'], ['shopping-bag', 'Shopping bag'], ['trophy', 'Trophy'], ['calculator', 'Calculator']]),
  ...of('Devices', [['headphones', 'Headphones'], ['game-controller', 'Game controller'], ['smartwatch', 'Smartwatch'], ['camera', 'Camera'], ['microphone', 'Microphone'], ['cloud-server', 'Cloud server'], ['robot-assistant', 'Robot assistant'], ['security-shield', 'Security shield'], ['folder', 'Folder'], ['light-bulb', 'Light bulb']]),
  ...of('Creative', [['paint-palette', 'Paint palette'], ['pencil-cup', 'Pencil cup'], ['pen-tool', 'Pen tool'], ['color-swatches', 'Color swatches'], ['clapperboard', 'Clapperboard'], ['paint-roller', 'Paint roller'], ['layer-stack', 'Layer stack'], ['magic-wand', 'Magic wand'], ['desk-lamp', 'Desk lamp'], ['vinyl-player', 'Vinyl player']]),
  ...of('Nature', [['potted-monstera', 'Potted monstera'], ['cactus', 'Cactus'], ['wind-turbine', 'Wind turbine'], ['mushrooms', 'Mushrooms'], ['weather', 'Weather'], ['floating-island', 'Floating island'], ['beehive', 'Beehive'], ['campfire', 'Campfire']]),
  ...of('Food and life', [['burger', 'Burger'], ['ramen-bowl', 'Ramen bowl'], ['bubble-tea', 'Bubble tea'], ['pancakes', 'Pancakes'], ['mango', 'Mango'], ['ice-cream', 'Ice cream'], ['suitcase', 'Suitcase'], ['hot-air-balloon', 'Hot air balloon'], ['rickshaw', 'Rickshaw'], ['cricket-set', 'Cricket set'], ['sneaker', 'Sneaker'], ['backpack', 'Backpack']]),
];
export const PACK_MAP = new Map(PACK.map((p) => [p.id, p]));
