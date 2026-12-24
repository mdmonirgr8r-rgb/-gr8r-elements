'use client';
import type { ReactNode } from 'react';
import { AppShell, type AppShellProps } from '@/components/gr8r/app-shell';
import type { NavGroup } from '@/components/gr8r/navigation';
import { ProfileMenu } from '@/components/gr8r/overlays';
import { LiveNow } from '@/screens/parts';

/* One sample product for all example screens, so that its menu leads to real pages. */
export const NAV: NavGroup[] = [
  { items: [{ href: '/preview/ai-chat-start', label: 'New chat', icon: 'edit' }, { href: '/preview/agents-hq', label: 'Headquarters', icon: 'home' }, { href: '/preview/agents-inbox', label: 'Inbox', icon: 'message', badge: 3 }] },
  { label: 'Agents', items: [{ href: '/preview/agents-list', label: 'Agents', icon: 'ai-agent' }, { href: '/preview/agents-tasks', label: 'Tasks', icon: 'list' }, { href: '/preview/agents-executions', label: 'Runs', icon: 'activity' }, { href: '/preview/agents-schedules', label: 'Schedules', icon: 'clock' }, { href: '/preview/agents-memory', label: 'Memory', icon: 'brain' }, { href: '/preview/agents-permissions', label: 'Permissions', icon: 'shield' }] },
  { label: 'Workspace', items: [{ href: '/preview/folders-overview', label: 'Folders', icon: 'folder' }, { href: '/preview/integrations-screen', label: 'Integrations', icon: 'plug' }, { href: '/preview/analytics-screen', label: 'Analytics', icon: 'bar-chart' }, { href: '/preview/settings-general', label: 'Settings', icon: 'settings' }] },
];
export function Brand({ name = 'Northstar' }: { name?: string }) {
  return <span className="flex items-center gap-2.5 text-g-h6"><svg aria-hidden width="22" height="22" viewBox="0 0 22 22"><rect width="22" height="22" rx="6" className="fill-g-ink" /><path d="M11 4.500l1.700 4.800 4.800 1.700-4.800 1.700L11 17.500l-1.700-4.800L4.500 11l4.800-1.700z" className="fill-g-bg" /></svg>{name}</span>;
}
export function Account({ compact }: { compact?: boolean }) {
  return <ProfileMenu compact={compact} name="Mira Solberg" detail="Energy team" items={[{ label: 'Profile', icon: 'user' }, { label: 'Billing', icon: 'database' }, { separator: true }, { label: 'Sign out', icon: 'arrow-right' }]} />;
}
/** The frame of the sample product. */
export function App({ at, children, ...p }: Partial<Omit<AppShellProps, 'current' | 'children'>> & { at: string; children: ReactNode }) {
  return <AppShell brand={<Brand />} groups={NAV} variant="inset" live={<LiveNow />} footer={<Account />} current={`/preview/${at}`} {...p}>{children}</AppShell>;
}
