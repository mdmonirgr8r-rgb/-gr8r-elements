'use client';
import { useEffect } from 'react';
import { SNIPPETS } from '@/lib/content/components';
/** Links such as /components#split-button were made before the HTML pieces had their own page. A full load keeps the part after the #, which a client navigation can lose. */
export function OldAnchors() { useEffect(() => { const id = location.hash.slice(1); if (SNIPPETS.some((s) => s.id === id)) location.replace(`/components/html#${id}`); }, []); return null; }
