import type { Category } from './index';
export const AGENTS: Partial<Record<Category, string>> = {
  agents: `
growth-rings|Growth Rings|signature|growth-rings|GrowthRings|The work of an agent as the rings of a tree, with a color for what should be remembered.|achievements,history|i|analytics|3.0.0
status-horizon|Status Horizon|signature|status-horizon|StatusHorizon|The state of an agent as a horizon: waves, handwriting, a flag that calls you, a sun.|ambient,display|a||3.0.0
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
agent-task|Agent Task Card|execution|agent-execution-card|AgentTask|One task with its state. Can hold smaller tasks.|Agent Task|s|
agent-progress|Agent Progress|execution|agent-execution-card|AgentProgress|One block for each step, so 3 steps and 30 steps look different.||a|
execution-history|Execution History|execution|agent-timeline|AgentExecutionHistory|Earlier runs. Each one opens to its steps.||i|
agent-network|Agent Network|orchestration|agent-workflow|AgentNetwork|Agents and who talks to whom, around the one with most links.||i|
agent-graph|Agent Graph|orchestration|agent-workflow|AgentGraph|Any relations, laid out from top to bottom, to read and explore.||i|
agent-routing|Agent Router|orchestration|agent-routing|AgentRouting|Which agent gets a request, and why.|Agent Routing|s|
agent-dependencies|Agent Dependencies|orchestration|agent-routing|AgentDependencies|What waits for what. Names the part that blocks.||s|
agent-collaboration|Agent Crew|orchestration|agent-routing|AgentCollaboration|One goal, several agents, and what each one does.|Agent Collaboration|s|
mobile-agent-timeline|Mobile Agent Timeline|patterns|agent-timeline|MobileAgentTimeline|The running step and a bar of all steps. Opens on a tap.||i|
compact-execution-card|Compact Execution Card|patterns|agent-execution-card|CompactExecutionCard|A run in one row.||i|
agent-board|Agent Board|agents-more|agent-boards|AgentBoard|Work in columns. Cards move by drag, or from their menu.|kanban|i||2.0.0
agent-branches|Agent Branches|agents-more|agent-maps|AgentBranches|Attempts that leave the main line, and the one that came back.|git,attempts|i||2.0.0
agent-checkpoints|Agent Checkpoints|agents-more|agent-records|AgentCheckpoints|Points a run can go back to, and what is set aside then.|restore,history|i||2.0.0
agent-consensus|Agent Consensus|agents-more|agent-records|AgentConsensus|How several agents voted, and whether that is enough.|vote,quorum|s|reasoning|2.0.0
agent-cursors|Agent Cursors|agents-more|agent-records|AgentCursors|Where agents work in a shared document.|multiplayer,presence|a||2.0.0
agent-finder|Agent Finder|agents-more|agent-boards|AgentFinder|Finds the right agent by what it can do.|search,directory|i||2.0.0
agent-findings|Agent Findings|agents-more|agent-records|AgentFindings|What an agent found, worst first, to keep or dismiss.|issues,review|i||2.0.0
agent-flame-graph|Agent Flame Graph|agents-more|agent-time|AgentFlameGraph|What called what, and how long each took. Press a part to zoom in.|profiler|i|analytics|2.0.0
agent-fleet|Agent Fleet|agents-more|agent-boards|AgentFleet|Hundreds of agents at once, one square each.|grid,swarm|i||2.0.0
agent-inbox|Agent Inbox|agents-more|agent-boards|AgentInbox|Questions, results and problems that agents sent you.|messages|i||2.0.0
agent-island|Agent Island|agents-more|agent-records|AgentIsland|A small bar over the page while an agent works.|dynamic island,pill|i||2.0.0
agent-issue-stack|Agent Issue Stack|agents-more|agent-records|AgentIssueStack|Issues that build on each other. One that fails holds up those above it.|stacked changes|i||2.0.0
agent-lanes|Agent Lanes|agents-more|agent-time|AgentLanes|Who worked when, one lane for each agent.|gantt|i||2.0.0
agent-ledger|Agent Ledger|agents-more|agent-records|AgentLedger|What each step cost, with a running total and a budget.|cost,spend|s|analytics|2.0.0
agent-loop|Agent Loop|agents-more|agent-maps|AgentLoop|An agent goes round until something is true.|cycle,iteration|s||2.0.0
agent-mailroom|Agent Mailroom|agents-more|agent-records|AgentMailroom|What agents write to each other, filtered by agent.|messages|i||2.0.0
agent-metro-map|Agent Metro Map|agents-more|agent-maps|AgentMetroMap|Streams of work as metro lines that cross where one needs the other.|subway|i||2.0.0
agent-monitor|Agent Monitor|agents-more|agent-boards|AgentMonitor|Agents that run right now, and how busy each was.|live|i|analytics|2.0.0
agent-org-chart|Agent Org Chart|agents-more|agent-org-chart|AgentOrgChart|A team of agents as a chart: follow a line, open one, fold a team.|hierarchy|a||2.0.0
agent-overlap-map|Agent Overlap Map|agents-more|agent-maps|AgentOverlapMap|What more than one agent touched, where changes can collide.|conflicts,matrix|s||2.0.0
agent-plan|Agent Plan|agents-more|agent-records|AgentPlan|What an agent is going to do, to change before it starts.|todo,steps|i|approvals|2.0.0
agent-queue|Agent Queue|agents-more|agent-boards|AgentQueue|What runs and what waits, in an order you can change.|backlog|i||2.0.0
agent-recap|Agent Recap|agents-more|agent-records|AgentRecap|What happened in a run, for someone who was not there.|summary|s||2.0.0
agent-roadmap|Agent Roadmap|agents-more|agent-time|AgentRoadmap|What agents will work on over weeks.|schedule|i||2.0.0
agent-sequence|Agent Sequence|agents-more|agent-maps|AgentSequence|Messages between agents in order, one column for each.|uml,diagram|s||2.0.0
agent-state-machine|Agent State Machine|agents-more|agent-maps|AgentStateMachine|The states an agent can be in, and where it can go from here.|fsm|s||2.0.0
agent-steering|Agent Steering|agents-more|agent-records|AgentSteering|Change the direction of an agent while it runs.|nudge,interrupt|i|approvals|2.0.0
agent-swimlane-card|Agent Swimlane Card|agents-more|agent-time|AgentSwimlaneCard|A small table of who does what in which phase.|matrix|s||2.0.0
agent-task-queue|Agent Task Queue|agents-more|agent-boards|AgentTaskQueue|The queue of every agent, so an uneven load is seen at once.|workload|s||2.0.0
agent-time-split|Agent Time Split|agents-more|agent-time|AgentTimeSplit|What the time of a run was spent on.|breakdown|s|analytics|2.0.0
agent-timing|Agent Timing|agents-more|agent-time|AgentTiming|How long each step took, with the longest marked.|waterfall|s|analytics|2.0.0
agent-trail|Agent Trail|agents-more|agent-records|AgentTrail|Where an agent went, in order, and what it kept.|path,browsing|s||2.0.0
agent-tree|Agent Tree|agents-more|agent-maps|AgentTree|A run and the runs it started, with folding branches.|subagents|i||2.0.0
agent-workbench|Agent Workbench|agents-more|agent-boards|AgentWorkbench|The conversation on one side, the work on the other.|canvas,artifact|i||2.0.0
`,
};
