/* id | name | file in screens/ | export | description */
export const SCREENS: Record<string, string> = {
  'Command center': `
agents-hq|Headquarters|agents|AgentsHq|The first page in the morning.
agents-orchestration|Live Orchestration|agents|AgentsOrchestration|How agents work together on one goal, live.
agents-inbox|Agent Inbox|agents|AgentsInboxScreen|Messages from agents, with the answer beside them.
agents-inbox-board|What Needs You|agents|AgentsInboxBoard|Questions sorted by what they hold up.
agents-activity|Activity|agents|AgentsActivity|Everything that happened, by agent.
agents-tasks|Tasks|agents|AgentsTasks|What has to be done, by day.
kanban-board-screen|Task Board|work|KanbanScreen|Tasks of people and agents in columns.
agents-roadmap|Roadmap|agents|AgentsRoadmapScreen|What agents work on over weeks.
agents-workload|Workload|agents|AgentsWorkload|Who has too much to do, and who could help.
schedule-screen|Week Schedule|work|ScheduleScreen|A week of appointments for people and agents.
`,
  'Conversations': `
ai-chat-start|New Conversation|ai|ChatStart|An empty chat that already knows what you may want.
ai-chat-overview|All Conversations|ai|ChatOverview|All conversations with what came out of them.
ai-chat-agents|Choose an Agent|ai|ChatAgents|Choose who you talk to.
ai-chat-double-sidebar|Answer with Sources|ai|ChatDoubleSidebar|Areas on the left, chats beside them.
ai-chat-progress|Deep Research|ai|ChatProgress|Long research, and what it has learned so far.
ai-chat-run|Chat with Approval|ai|ChatRun|A conversation in which work is done and approved.
ai-chat-agent-run|Steer a Run|ai|ChatAgentRun|One agent at work, with room to steer it.
agents-thread|Task Thread|agents|AgentsThread|One task and all that was said about it.
mail-inbox|Mail with Drafts|work|MailInbox|Mail that is sorted, with a draft for each answer.
`,
  'Runs and tracing': `
agents-executions|All Runs|agents|AgentsExecutions|All runs, with filters.
agents-run-detail|Run Detail|agents|AgentsRunDetail|One run with its steps, findings and cost.
agents-step-inspector|Step Inspector|agents|AgentsStepInspector|One step of a run, taken apart.
agents-run-handoffs|Handoffs|agents|AgentsRunHandoffs|How work went from one agent to the next.
agents-tool-calls|Tool Calls|agents|AgentsToolCalls|What was called, how long it took, what failed.
agents-investigation|Investigation|agents|AgentsInvestigation|Something went wrong: what, when and why.
workflow-builder|Workflow Builder|work|WorkflowBuilder|Draw a workflow and set up each step.
agents-schedules|Automatic Runs|agents|AgentsSchedules|What starts by itself, and when it may.
`,
  'Agents and knowledge': `
agents-list|Agent Directory|agents|AgentsList|Find an agent and see how it does.
agents-skills|Skills|agents|AgentsSkills|What agents have learned to do.
agents-memory|Memory|agents|AgentsMemoryScreen|What agents know, and where it comes from.
agents-permissions|Permissions|agents|AgentsPermissions|What each agent may do, and when it asks.
agents-guardrails|Guardrails|agents|AgentsGuardrails|What is checked before anything happens.
agents-releases|Agent Versions|agents|AgentsReleases|Versions of an agent, and what changed.
evals-screen|Evals|work|EvalsScreen|Is the new version better? Case by case.
`,
  'Business': `
crm-screen|Customers|work|CrmScreen|Customers, with what to do next.
accounts-database|Accounts|work|AccountsDatabase|A long table that agents keep up to date.
folders-overview|Folders|work|FoldersOverview|Folders with what is new in them.
folders-detail|Folder with Files|work|FoldersDetail|One folder: its tree, its files, and what agents did.
integrations-screen|Integrations|work|IntegrationsScreen|Services to connect, with the settings of each.
analytics-screen|Analytics|work|AnalyticsScreen|Runs, agents, errors and hours on one page.
ai-chat-revenue-analyst|Revenue Analyst|ai|RevenueAnalyst|Questions about sales, answered with charts.
ai-chat-spend-planner|Spend Planner|ai|SpendPlanner|Plan what agents may spend, before they spend it.
agents-usage|Usage|agents|AgentsUsage|What was used, and whether it lasts.
agents-model-usage|Model Costs|agents|AgentsModelUsage|What each model read, wrote and cost.
ai-search-prompt-explorer|Prompt Explorer|ai|SearchPrompts|One prompt on several models, side by side.
ai-search-regions|Visibility by Region|ai|SearchRegions|How often AI search names you, by region.
`,
  'Getting started': `
onboarding-start|Setup, Your Goals|setup|OnboardingStart|What agents should do, chosen on the first page.
onboarding-website|Setup, Your Website|setup|OnboardingWebsite|Reads your pages, so that answers fit.
onboarding-brand|Setup, Your Brand|setup|OnboardingBrand|Name, color and logo, with a live preview.
onboarding-tone|Setup, Your Tone|setup|OnboardingTone|One message in three tones.
onboarding-ready|Setup, Team Ready|setup|OnboardingReady|The team is ready, and what comes next.
`,
  'Settings': `
settings-general|Settings, General|setup|SettingsGeneral|The workspace, and how much agents may do.
settings-profile|Settings, Profile|setup|SettingsProfile|Who you are, and what agents remember.
settings-preferences|Settings, Preferences|setup|SettingsPreferences|Look, writing and keys.
settings-notifications|Settings, Notifications|setup|SettingsNotifications|What reaches you, where and when.
settings-privacy|Settings, Privacy|setup|SettingsPrivacy|What is kept, and what is left out.
settings-billing|Settings, Billing|setup|SettingsBilling|Plan, limit and invoices.
settings-teams|Settings, Teams|setup|SettingsTeams|People, roles and approvals.
settings-models|Settings, Models|setup|SettingsModels|The usual model, and what stands in for it.
settings-security|Settings, Security|setup|SettingsSecurity|Signing in, sessions and rights.
`,
  'Complete products': `
research-agent|Research Agent|examples/research-agent|ResearchAgent|One agent answers a question. You see its steps, tools, sources and the answer as it is written, and you can stop it.
multi-agent-dashboard|Multi Agent Dashboard|examples/multi-agent-dashboard|MultiAgentDashboard|Five agents at work: who does what, what it costs, and which runs need you.
approval-workflow|Approval Workflow|examples/approval-workflow|ApprovalWorkflow|A workflow stops before mail goes out. Nothing is sent until you approve, and every answer stays on record.
developer-console|Developer Console|examples/developer-console|DeveloperConsole|Find out why a run was slow or failed: trace, events, logs, requests.
mobile-assistant|Mobile Assistant|examples/mobile-assistant|MobileAssistant|Chat, runs and agents on a phone. Approvals rise from the bottom, near the thumb.
desktop-workspace|Desktop Workspace|examples/desktop-workspace|DesktopWorkspace|Runs, conversation and workflow side by side, in panels that you can resize.
`,
  'App frames': `
shell-inset|Frame, Inset|shells|ShellInset|The page is a panel on a quiet ground.
shell-flat|Frame, Flat|shells|ShellFlat|Lines divide the areas. For products with a lot of data.
shell-floating|Frame, Floating|shells|ShellFloating|The navigation is a panel of its own.
shell-island|Frame, Island|shells|ShellIsland|A small bar on top, for one main task.
`,
};
