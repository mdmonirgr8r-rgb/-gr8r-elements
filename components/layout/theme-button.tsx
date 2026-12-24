'use client';
import { view } from '@/lib/client/theme';
import { I } from '../ui';
const NEXT = { light: 'dark', dark: 'system', system: 'light' } as const, WORD = { light: 'Light', dark: 'Dark', system: 'Like the device' }, ICON = { light: 'sun', dark: 'moon', system: 'monitor' };
export function ThemeButton({ wide }: { wide: boolean }) { const t = view.use((s) => s.theme); return <button className={`nav w-full ${wide ? '' : 'justify-center px-0'}`} aria-label={`Theme: ${WORD[t]}. Change to ${WORD[NEXT[t]]}`} onClick={() => view.set({ theme: NEXT[t] })}><I n={ICON[t]} size={18} style="duotone" color="#6B7694" />{wide && <><span>Theme</span><span className="ml-auto text-xs text-muted">{WORD[t]}</span></>}</button>; }
