/** The soft glass icon set: names and groups only. The forms are in lib/three/glass-icons.js, so this list stays light. */
export const GLASS_GROUPS = ['Finance', 'Learning', 'Technology', 'Rewards', 'Everyday'] as const;
export type GlassGroup = (typeof GLASS_GROUPS)[number];
/** key is the form in glass-icons.js, id is the item in the library. */
export interface GlassIcon { key: string; id: string; name: string; group: GlassGroup; emblem: string }
const of = (group: GlassGroup, list: [key: string, name: string, emblem: string][]): GlassIcon[] => list.map(([key, name, emblem]) => ({ key, id: `glass-${key}`, name, group, emblem }));
export const GLASS: GlassIcon[] = [
  ...of('Finance', [['money-bag', 'Money bag', 'dollar sign'], ['wallet', 'Wallet', 'clasp'], ['coins', 'Coins', 'star'], ['credit-card', 'Credit card', 'chip and lines'], ['piggy-bank', 'Piggy bank', 'coin'], ['bank', 'Bank', 'coin'], ['receipt', 'Receipt', 'check mark'], ['safe', 'Safe', 'dial'], ['bar-chart', 'Bar chart', 'star'], ['pie-chart', 'Pie chart', 'percent sign']]),
  ...of('Learning', [['book', 'Open book', 'bookmark'], ['speech-bubble', 'Speech bubble', 'three dots'], ['chat-bubbles', 'Translate', 'letters A and অ'], ['globe', 'Globe', 'location pin'], ['graduation-cap', 'Graduation cap', 'star'], ['microphone', 'Microphone', 'sound wave'], ['headphones', 'Headphones', 'music note'], ['flashcards', 'Flashcards', 'check mark'], ['pencil', 'Pencil', 'spark'], ['certificate', 'Certificate', 'ribbon seal']]),
  ...of('Technology', [['robot', 'Robot', 'eyes and smile'], ['brain', 'Brain', 'spark'], ['chip', 'Processor', 'four-point star'], ['wand', 'Magic wand', 'star'], ['cloud', 'Cloud', 'plus sign'], ['laptop', 'Laptop', 'play'], ['smartphone', 'Smartphone', 'check mark'], ['database', 'Database', 'three dots'], ['code-window', 'Code window', 'angle brackets'], ['gear', 'Gear', 'lightning bolt']]),
  ...of('Rewards', [['trophy', 'Trophy', 'star'], ['medal', 'Medal', 'crown'], ['flame', 'Flame', 'lightning bolt'], ['target', 'Target', 'bullseye'], ['rocket', 'Rocket', 'window'], ['gift', 'Gift box', 'heart'], ['gem', 'Gemstone', 'spark'], ['mountain', 'Summit flag', 'star'], ['hourglass', 'Hourglass', 'clock face'], ['crown', 'Crown', 'diamond']]),
  ...of('Everyday', [['bell', 'Bell', 'dot'], ['calendar', 'Calendar', 'check mark'], ['shield', 'Shield', 'check mark'], ['padlock', 'Padlock', 'keyhole'], ['envelope', 'Envelope', 'heart'], ['magnifier', 'Search', 'spark'], ['folder', 'Folder', 'plus sign'], ['profile', 'Profile', 'person'], ['shopping-bag', 'Shopping bag', 'smile'], ['video-camera', 'Video camera', 'play']]),
];
export const GLASS_MAP = new Map<string, GlassIcon>(GLASS.map((g) => [g.id, g]));
