'use client';
import { useState } from 'react';
import { GLASS } from '@/lib/content/glass-icons';
import { MODELS } from '@/lib/content/models';
import { PACK } from '@/lib/content/pack-icons';
import { PageHead, Segmented } from '../ui';
import { GlassIcons } from './glass-icons';
import { PackIcons } from './pack-icons';
import { Three } from './three';
export type Set3D = 'pack' | 'icons' | 'models';
const NOTE = { pack: `${PACK.length} original objects as real 3D models in one style. Turn one in the preview, then save a transparent PNG, a WEBP or a GLB model.`, icons: `${GLASS.length} original objects in one frosted glass material. Select one to save it as a 2048 px PNG with a clear background.`, models: 'Turn, recolor and refinish each model in the browser, then export a GLB scene or a still. Any library icon can be extruded too.' }, AT = { pack: '/3d', icons: '/3d?set=glass', models: '/3d?set=models' };
/** The three parts of 3D Assets under one heading. The address keeps the choice. */
export function Assets3D({ start, open }: { start: Set3D; open: string }) {
  const [set, setSet] = useState<Set3D>(start), pick = (s: Set3D) => { setSet(s); history.replaceState(null, '', AT[s]); }, here = (s: Set3D) => (start === s ? open : '');
  return <><PageHead title="3D Assets" note={NOTE[set]}><Segmented label="Kind of 3D asset" className="max-w-full max-sm:[&_button]:px-2" value={set} options={[['pack', `Icon pack ${PACK.length}`], ['icons', `Glass icons ${GLASS.length}`], ['models', `Models ${MODELS.length}`]] as const} onChange={pick} /></PageHead>{set === 'pack' ? <PackIcons open={here('pack')} /> : set === 'icons' ? <GlassIcons open={here('icons')} /> : <Three open={here('models')} />}</>;
}
