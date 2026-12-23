export interface ExampleInfo {
  id: string;
  name: string;
  description: string;
  components: string[];
  /** Shown on a phone-sized stage. */ phone?: boolean;
}
export const examples: ExampleInfo[] = [
  {
    id: 'research-agent',
    name: 'Research agent',
    description:
      'One agent answers a question. You see its steps, tools, sources and the answer as it is written, and you can stop it.',
    components: [
      'agent-execution-card',
      'agent-response',
      'agent-switcher',
      'context-indicator',
      'prompt-input',
      'prompt-suggestions',
      'tool-execution-timeline',
    ],
  },
  {
    id: 'multi-agent-dashboard',
    name: 'Multi agent dashboard',
    description: 'Five agents at work: who does what, what it costs, and which runs need you.',
    components: [
      'agent-activity',
      'agent-network',
      'agent-performance',
      'compact-execution-card',
      'cost-tracking',
      'error-distribution',
      'execution-analytics',
      'tabs',
    ],
  },
  {
    id: 'approval-workflow',
    name: 'Approval workflow',
    description:
      'A workflow stops before mail goes out. Nothing is sent until you approve, and every answer stays on record.',
    components: ['action-confirmation', 'agent-workflow', 'approval-card', 'human-review-timeline', 'review-card'],
  },
  {
    id: 'developer-console',
    name: 'Developer console',
    description: 'Find out why a run was slow or failed: trace, events, logs, requests.',
    components: [
      'api-request-viewer',
      'api-response-viewer',
      'event-inspector',
      'execution-trace',
      'log-viewer',
      'tabs',
      'terminal',
    ],
  },
  {
    id: 'mobile-assistant',
    name: 'Mobile AI assistant',
    description: 'Chat, runs and agents on a phone. Approvals rise from the bottom, near the thumb.',
    components: [
      'agent-identity-card',
      'bottom-sheet',
      'chat-interface',
      'compact-execution-card',
      'mobile-agent-timeline',
      'mobile-navigation',
      'risk-indicator',
    ],
    phone: true,
  },
  {
    id: 'desktop-workspace',
    name: 'Desktop agent workspace',
    description: 'Runs, conversation and workflow side by side, in panels that you can resize.',
    components: [
      'agent-timeline',
      'chat-interface',
      'command-palette',
      'desktop-sidebar',
      'execution-playback',
      'resizable-panels',
      'responsive-toolbar',
    ],
  },
];
