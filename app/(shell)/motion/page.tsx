import { STYLES, type StyleId } from '@gr8rstudio/core';
import { MotionStudio } from '@/components/motion/motion-studio';
import { Effects } from '@/components/motion/effects';
export const metadata = { title: 'Motion' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) { const s = await searchParams; return <><MotionStudio icon={s.icon ?? 'bell'} preset={s.preset ?? 'ring'} style={STYLES.includes(s.style as StyleId) ? (s.style as StyleId) : 'duotone'} /><Effects open={s.effect} /></>; }
