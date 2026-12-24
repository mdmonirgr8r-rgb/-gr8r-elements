'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SNIPPETS } from '@/lib/content/components';
/** Links such as /components#split-button were made before the HTML pieces had their own page. */
export function OldAnchors() { const r = useRouter(); useEffect(() => { const id = location.hash.slice(1); if (SNIPPETS.some((s) => s.id === id)) r.replace(`/components/html#${id}`); }, [r]); return null; }
