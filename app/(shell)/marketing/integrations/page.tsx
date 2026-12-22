import { Suspense } from 'react';
import { Integrations } from '@/components/email/pages/integrations';
export const metadata = { title: 'Integrations' };
export default function Page() { return <Suspense><Integrations /></Suspense>; }
