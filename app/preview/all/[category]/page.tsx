import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORIES, entries, type Category } from '@/catalog';
import { Gallery } from '@/site/gallery';
export const metadata: Metadata = { title: 'All states', robots: { index: false } };
/** All components of one group in all states, for visual tests. */
export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!(category in CATEGORIES)) notFound();
  return (
    <main className="p-4 sm:p-8">
      <h1 className="mb-6 text-g-h3">{CATEGORIES[category as Category]}</h1>
      <Gallery
        category={category as Category}
        items={entries.filter((e) => e.category === category).map((e) => ({ id: e.id, name: e.name }))}
      />
    </main>
  );
}
