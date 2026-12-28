import type { AvatarMeta, Temper } from './types';
/** Who carries himself how. The others get a temper that fits their kind. */
const OWN: Record<string, Temper> = {
  pomo: 'wobbly', tuft: 'bouncy', umber: 'shy', magma: 'heavy', kettle: 'jumpy', fathom: 'heavy', lantern: 'calm', hatch: 'jumpy', syntax: 'floaty', nimbus: 'wobbly', prism: 'floaty', relay: 'bouncy',
  nastro: 'floaty', fibon: 'wobbly', trefol: 'floaty', agata: 'calm', strix: 'proud', tuco: 'proud', leo: 'proud', baleen: 'heavy', merlo: 'calm', slimo: 'wobbly', ronin: 'heavy', tube: 'jumpy',
  tunde: 'bouncy', tariq: 'calm', olaf: 'heavy', hugo: 'proud', carton: 'jumpy', gable: 'calm', arcade: 'bouncy', lander: 'floaty',
};
const KIND: Record<AvatarMeta['type'], readonly Temper[]> = { Agent: ['calm', 'bouncy', 'jumpy'], Robot: ['jumpy', 'calm', 'proud'], Creature: ['wobbly', 'bouncy', 'shy'], Animal: ['shy', 'proud', 'bouncy'], Object: ['calm', 'bouncy', 'wobbly'], Man: ['calm', 'proud', 'heavy'], Shape: ['calm', 'wobbly', 'proud'] };
export const temper = (a: AvatarMeta, floats = false): Temper => OWN[a.id] ?? (floats ? 'floaty' : KIND[a.type][(a.id.charCodeAt(0) + a.id.length) % 3]);
