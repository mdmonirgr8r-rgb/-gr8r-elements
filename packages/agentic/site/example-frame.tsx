'use client';
import dynamic from 'next/dynamic';
const all = {
  'research-agent': dynamic(() => import('@/examples/research-agent')),
  'multi-agent-dashboard': dynamic(() => import('@/examples/multi-agent-dashboard')),
  'approval-workflow': dynamic(() => import('@/examples/approval-workflow')),
  'developer-console': dynamic(() => import('@/examples/developer-console')),
  'mobile-assistant': dynamic(() => import('@/examples/mobile-assistant')),
  'desktop-workspace': dynamic(() => import('@/examples/desktop-workspace')),
};
export function ExampleApp({ id }: { id: string }) {
  const C = all[id as keyof typeof all];
  return <C />;
}
