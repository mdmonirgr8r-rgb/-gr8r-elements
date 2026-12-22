import type { ReactNode } from 'react';
import { StudioNav } from '@/components/email/nav';
export default function Layout({ children }: { children: ReactNode }) { return <><StudioNav />{children}</>; }
