/* id | name | file in screens/ | export | description */
export const SCREENS: Record<string, string> = {
  'Complete examples': `
research-agent|Research agent|examples/research-agent|ResearchAgent|One agent answers a question. You see its steps, tools, sources and the answer as it is written, and you can stop it.
multi-agent-dashboard|Multi agent dashboard|examples/multi-agent-dashboard|MultiAgentDashboard|Five agents at work: who does what, what it costs, and which runs need you.
approval-workflow|Approval workflow|examples/approval-workflow|ApprovalWorkflow|A workflow stops before mail goes out. Nothing is sent until you approve, and every answer stays on record.
developer-console|Developer console|examples/developer-console|DeveloperConsole|Find out why a run was slow or failed: trace, events, logs, requests.
mobile-assistant|Mobile AI assistant|examples/mobile-assistant|MobileAssistant|Chat, runs and agents on a phone. Approvals rise from the bottom, near the thumb.
desktop-workspace|Desktop agent workspace|examples/desktop-workspace|DesktopWorkspace|Runs, conversation and workflow side by side, in panels that you can resize.
`,
};
