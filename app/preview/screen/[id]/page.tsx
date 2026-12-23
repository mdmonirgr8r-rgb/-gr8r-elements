import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { examples } from '@/examples/list';
import { ExampleApp } from '@/site/example-frame';
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; return { title: examples.find((e) => e.id === id)?.name, robots: { index: false } }; }
export default async function Page({ params }: P) { const { id } = await params; if (!examples.some((e) => e.id === id)) notFound(); return <main className={`bg-g-bg font-g-sans text-[16px] text-g-ink ${id === 'mobile-assistant' || id === 'desktop-workspace' ? 'h-dvh' : 'min-h-dvh'}`}><ExampleApp id={id} /></main>; }
