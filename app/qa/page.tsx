import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { QaReview } from '@/components/qa/review';
export const metadata: Metadata = { title: 'Icon QA', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
/** Local review tool. Started by `npm run qa`, and not served otherwise. */
export default function Page() { if (process.env.GR8R_QA !== '1') notFound(); return <QaReview />; }
