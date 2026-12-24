import type { Category } from './index';
export const AGENTS: Partial<Record<Category, string>> = {
  agents: `
agent-avatar|Agent Avatar|identity|agent-avatar|AgentAvatar|A square picture for an agent, with a notch where its state sits. People are round, agents are square.||s|
agent-profile|Agent Profile|identity|agent-profile|AgentProfile|Everything about one agent: what it is for, what it may use, how it does.||s|
agent-identity-card|Agent Identity Card|identity|agent-profile|AgentIdentityCard|Who an agent is, on two lines. Can be a choice in a list.||s|
agent-status|Agent Status|identity|agent-status|AgentStatus,StatusGlyph|The state of an agent in words, with the mark that is used everywhere.||a|
agent-status-capsule|Agent Status Capsule|identity|agent-status|AgentStatusCapsule|Name, state and time in one line, for headers and tight places.||s|
agent-presence|Agent Presence|identity|agent-avatar|AgentPresence|A dot and a word: online, busy, away.||s|
agent-switcher|Agent Switcher|identity|agent-switcher|AgentSwitcher|Changes the agent you talk to. Gets a search field when there are many.||i|
agent-group|Agent Group|identity|agent-avatar|AgentGroup|Several agents in a row. The ones that do not fit are counted.||s|
agent-activity|Agent Activity Log|identity|agent-activity|AgentActivity|Who did what, newest first.|Agent Activity|i|
agent-badge|Agent Badge|identity|agent-status|AgentBadge|A tinted state label for tables and cards.||s|
agent-assignment|Agent Assignment|identity|agent-profile|AgentAssignment|Who works on what, and who asked for it.||s|
agent-timeline|Agent Timeline|execution|agent-timeline|AgentTimeline|What an agent did, step by step. Long runs fold their finished middle.||i|
agent-execution-card|Agent Execution Card|execution|agent-execution-card|AgentExecutionCard|One run of one agent: goal, progress, time, steps, and how to stop it.||i|
agent-thinking|Agent Thinking|execution|agent-state|AgentThinking|The agent is choosing what to do.||a|
agent-working|Agent Working|execution|agent-state|AgentWorking|The agent is doing something now.||a|
agent-completed|Agent Completed|execution|agent-state|AgentCompleted|The agent is done, with the result in one sentence.||s|
agent-failed|Agent Failed|execution|agent-state|AgentFailed|What went wrong and the next step. Read aloud at once.||s|
agent-waiting|Agent Waiting|execution|agent-state|AgentWaiting|The agent cannot go on without a person.||s|
agent-handoff|Agent Handoff|execution|agent-handoff|AgentHandoff|Work passes from one agent to the next, with the reason and what is passed on.||a|
agent-task|Agent Task|execution|agent-execution-card|AgentTask|One task with its state. Can hold smaller tasks.||s|
agent-progress|Agent Progress|execution|agent-execution-card|AgentProgress|One block for each step, so 3 steps and 30 steps look different.||a|
execution-history|Execution History|execution|agent-timeline|AgentExecutionHistory|Earlier runs. Each one opens to its steps.||i|
agent-network|Agent Network|orchestration|agent-workflow|AgentNetwork|Agents and who talks to whom, around the one with most links.||i|
agent-graph|Agent Graph|orchestration|agent-workflow|AgentGraph|Any relations, laid out from top to bottom, to read and explore.||i|
agent-routing|Agent Router|orchestration|agent-routing|AgentRouting|Which agent gets a request, and why.|Agent Routing|s|
agent-dependencies|Agent Dependencies|orchestration|agent-routing|AgentDependencies|What waits for what. Names the part that blocks.||s|
agent-collaboration|Agent Crew|orchestration|agent-routing|AgentCollaboration|One goal, several agents, and what each one does.|Agent Collaboration|s|
mobile-agent-timeline|Mobile Agent Timeline|patterns|agent-timeline|MobileAgentTimeline|The running step and a bar of all steps. Opens on a tap.||i|
compact-execution-card|Compact Execution Card|patterns|agent-execution-card|CompactExecutionCard|A run in one row.||i|
`,
};
