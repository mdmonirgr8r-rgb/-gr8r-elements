import { PUBLIC_URL } from '@/lib/server/origin';
import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
export const metadata: Metadata = { metadataBase: new URL(PUBLIC_URL || 'http://localhost:3000'), title: { default: 'Gr8r Elements | Everything You Need to Create', template: '%s | Gr8r Elements' }, applicationName: 'Gr8r Elements', creator: 'Gr8r Studio', publisher: 'Gr8r Studio', description: 'Everything You Need to Create. Original icons in 13 styles with motion, sound and real exports.', icons: { icon: '/icon.svg' } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };
export default function Root({ children }: { children: React.ReactNode }) { return <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}><body>{children}</body></html>; }
