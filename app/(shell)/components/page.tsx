import { Suspense } from 'react';
import { Gallery, Kinds } from '@/components/gallery/gallery';
import { OldAnchors } from '@/components/gallery/old-anchors';
import { PageHead } from '@/components/ui';
import { AGENTIC } from '@/lib/content/agentic';
export const metadata = { title: 'Components', description: 'React components for AI agents: live, inspectable, and copied into your project as source.' };
export default function Page() { return <><PageHead title="Components" note={`${AGENTIC.length} working React components for AI agents. Try them here, inspect every pixel, and take the source.`} /><div className="mb-1"><Kinds at="components" /></div><OldAnchors /><Suspense><Gallery /></Suspense></>; }
