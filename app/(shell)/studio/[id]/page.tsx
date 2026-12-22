import { notFound } from 'next/navigation';
import { GLYPH_MAP, STYLES, type StyleId } from '@gr8rstudio/core';
import { Studio } from '@/components/icon-editor/studio';
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
export async function generateMetadata({ params }: P) { return { title: GLYPH_MAP.get((await params).id)?.name ?? 'Icon' }; }
export default async function Page({ params, searchParams }: P) { const { id } = await params, s = await searchParams; if (!GLYPH_MAP.has(id)) notFound(); return <Studio key={id} id={id} style={STYLES.includes(s.style as StyleId) ? (s.style as StyleId) : undefined} extra={(s.with ?? '').split(',').filter((x) => GLYPH_MAP.has(x)).slice(0, 60)} />; }
