'use client';
import ResearchAgent from '@/examples/research-agent';
import MultiAgentDashboard from '@/examples/multi-agent-dashboard';
import ApprovalWorkflow from '@/examples/approval-workflow';
import DeveloperConsole from '@/examples/developer-console';
import MobileAssistant from '@/examples/mobile-assistant';
import DesktopWorkspace from '@/examples/desktop-workspace';
import { demo } from '@/demos/kit';

export default {
  'research-agent': demo({}, () => <ResearchAgent />, { bleed: true }),
  'multi-agent-dashboard': demo({}, () => <MultiAgentDashboard />, { bleed: true }),
  'approval-workflow': demo({}, () => <ApprovalWorkflow />, { bleed: true }),
  'developer-console': demo({}, () => <DeveloperConsole />, { bleed: true }),
  'mobile-assistant': demo({}, () => <div className="h-dvh"><MobileAssistant /></div>, { bleed: true }),
  'desktop-workspace': demo({}, () => <div className="h-dvh"><DesktopWorkspace /></div>, { bleed: true }),
};
