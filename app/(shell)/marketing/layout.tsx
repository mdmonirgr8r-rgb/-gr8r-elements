import type { ReactNode } from 'react';
import { WorkspaceFrame } from '@/components/email/nav';
export default function Layout({ children }: { children: ReactNode }) { return <WorkspaceFrame>{children}</WorkspaceFrame>; }
