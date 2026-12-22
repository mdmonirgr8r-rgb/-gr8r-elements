import { CollectionPage } from '@/components/pages/collections';
export const metadata = { title: 'Collection' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <CollectionPage id={(await params).id} />; }
