'use client';
import { useState } from 'react';
import { GLASS } from '@/lib/content/glass-icons';
import { MODELS } from '@/lib/content/models';
import { PageHead, Segmented } from '../ui';
import { GlassIcons } from './glass-icons';
import { Three } from './three';
export type Set3D = 'icons' | 'models';
const NOTE = { icons: `${GLASS.length} original objects in one frosted glass material. Select one to save it as a 2048 px PNG with a clear background.`, models: 'Turn, recolor and refinish each model in the browser, then export a GLB scene or a still. Any library icon can be extruded too.' };
/** The two parts of 3D Assets under one heading. The address keeps the choice. */
export function Assets3D({ start, open }: { start: Set3D; open: string }) {
  const [set, setSet] = useState<Set3D>(start), pick = (s: Set3D) => { setSet(s); history.replaceState(null, '', s === 'icons' ? '/3d' : '/3d?set=models'); };
  return <><PageHead title="3D Assets" note={NOTE[set]}><Segmented label="Kind of 3D asset" value={set} options={[['icons', `Glass icons ${GLASS.length}`], ['models', `Models ${MODELS.length}`]] as const} onChange={pick} /></PageHead>{set === 'icons' ? <GlassIcons open={start === 'icons' ? open : ''} /> : <Three open={start === 'models' ? open : ''} />}</>;
}
