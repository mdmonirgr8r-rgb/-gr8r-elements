/* id | name | file in screens/ | export | description */
export const SCREENS: Record<string, string> = {
  'App shells': `
shell-flat|App Shell / Flat|shells|ShellFlat|Lines divide the areas. For products with a lot of data.
shell-floating|App Shell / Floating|shells|ShellFloating|The navigation is a panel of its own.
shell-inset|App Shell / Inset|shells|ShellInset|The page is a panel on a quiet ground.
shell-island|App Shell / Island|shells|ShellIsland|A small bar on top, for one main task.
`,
  'Chat': `
ai-chat-start|AI Chat / Start|ai|ChatStart|An empty chat that already knows what you may want.
ai-chat-overview|AI Chat / Overview|ai|ChatOverview|All conversations with what came out of them.
ai-chat-agents|AI Chat / Agents|ai|ChatAgents|Choose who you talk to.
ai-chat-double-sidebar|AI Chat / Double Sidebar|ai|ChatDoubleSidebar|Areas on the left, chats beside them.
ai-chat-progress|AI Chat / Progress|ai|ChatProgress|Long research, and what it has learned so far.
ai-chat-run|AI Chat / Run|ai|ChatRun|A conversation in which work is done and approved.
ai-chat-revenue-analyst|AI Chat / Revenue Analyst|ai|RevenueAnalyst|Questions about sales, answered with charts.
ai-chat-spend-planner|AI Chat / Spend Planner|ai|SpendPlanner|Plan what agents may spend, before they spend it.
ai-chat-agent-run|AI Chat / Agent Run|ai|ChatAgentRun|One agent at work, with room to steer it.
`,
  'Search': `
ai-search-prompt-explorer|AI Search / Prompt Explorer|ai|SearchPrompts|One prompt on several models, side by side.
ai-search-regions|AI Search / Regions|ai|SearchRegions|How often AI search names you, by region.
`,
  'Work': `
folders-overview|Folders / Overview|work|FoldersOverview|Folders with what is new in them.
folders-detail|Folders / Detail|work|FoldersDetail|One folder: its tree, its files, and what agents did.
integrations-screen|Integrations|work|IntegrationsScreen|Services to connect, with the settings of each.
crm-screen|CRM|work|CrmScreen|Customers, with what to do next.
kanban-board-screen|Kanban Board|work|KanbanScreen|Tasks of people and agents in columns.
workflow-builder|Workflow Builder|work|WorkflowBuilder|Draw a workflow and set up each step.
schedule-screen|Schedule|work|ScheduleScreen|A week of appointments for people and agents.
accounts-database|Accounts / Database|work|AccountsDatabase|A long table that agents keep up to date.
mail-inbox|Mail / Inbox|work|MailInbox|Mail that is sorted, with a draft for each answer.
analytics-screen|Analytics|work|AnalyticsScreen|Runs, agents, errors and hours on one page.
evals-screen|Evals|work|EvalsScreen|Is the new version better? Case by case.
`,
  'Agents': `
agents-orchestration|Agent / Orchestration|agents|AgentsOrchestration|How agents work together on one goal, live.
agents-thread|Agent / Thread|agents|AgentsThread|One task and all that was said about it.
agents-tool-calls|Agent / Tool Calls|agents|AgentsToolCalls|What was called, how long it took, what failed.
agents-inbox|Agent / Inbox|agents|AgentsInboxScreen|Messages from agents, with the answer beside them.
agents-roadmap|Agent / Roadmap|agents|AgentsRoadmapScreen|What agents work on over weeks.
agents-executions|Agent / Executions|agents|AgentsExecutions|All runs, with filters.
agents-inbox-board|Agent / Inbox Board|agents|AgentsInboxBoard|Questions sorted by what they hold up.
agents-step-inspector|Agent / Step Inspector|agents|AgentsStepInspector|One step of a run, taken apart.
agents-guardrails|Agent / Guardrails|agents|AgentsGuardrails|What is checked before anything happens.
agents-model-usage|Agent / Model Usage|agents|AgentsModelUsage|What each model read, wrote and cost.
agents-workload|Agent / Workload|agents|AgentsWorkload|Who has too much to do, and who could help.
agents-investigation|Agent / Investigation|agents|AgentsInvestigation|Something went wrong: what, when and why.
agents-releases|Agent / Releases|agents|AgentsReleases|Versions of an agent, and what changed.
agents-run-handoffs|Agent Run / Handoffs|agents|AgentsRunHandoffs|How work went from one agent to the next.
agents-list|Agent / Agents|agents|AgentsList|Find an agent and see how it does.
agents-hq|Agent / HQ|agents|AgentsHq|The first page in the morning.
agents-run-detail|Agent / Run Detail|agents|AgentsRunDetail|One run with its steps, findings and cost.
agents-tasks|Agent / Tasks|agents|AgentsTasks|What has to be done, by day.
agents-memory|Agent / Memory|agents|AgentsMemoryScreen|What agents know, and where it comes from.
agents-permissions|Agent / Permissions|agents|AgentsPermissions|What each agent may do, and when it asks.
agents-usage|Agent / Usage|agents|AgentsUsage|What was used, and whether it lasts.
agents-activity|Agent / Activity|agents|AgentsActivity|Everything that happened, by agent.
agents-schedules|Agent / Schedules|agents|AgentsSchedules|What starts by itself, and when it may.
agents-skills|Agent / Skills|agents|AgentsSkills|What agents have learned to do.
`,
  'First steps': `
onboarding-start|Onboarding|setup|OnboardingStart|What agents should do, chosen on the first page.
onboarding-website|Onboarding / Website|setup|OnboardingWebsite|Reads your pages, so that answers fit.
onboarding-brand|Onboarding / Brand|setup|OnboardingBrand|Name, color and logo, with a live preview.
onboarding-tone|Onboarding / Tone|setup|OnboardingTone|One message in three tones.
onboarding-ready|Onboarding / Ready|setup|OnboardingReady|The team is ready, and what comes next.
`,
  'Settings': `
settings-general|Settings / General|setup|SettingsGeneral|The workspace, and how much agents may do.
settings-profile|Settings / Profile|setup|SettingsProfile|Who you are, and what agents remember.
settings-preferences|Settings / Preferences|setup|SettingsPreferences|Look, writing and keys.
settings-notifications|Settings / Notifications|setup|SettingsNotifications|What reaches you, where and when.
settings-privacy|Settings / Privacy|setup|SettingsPrivacy|What is kept, and what is left out.
settings-billing|Settings / Billing|setup|SettingsBilling|Plan, limit and invoices.
settings-teams|Settings / Teams|setup|SettingsTeams|People, roles and approvals.
settings-models|Settings / Models|setup|SettingsModels|The usual model, and what stands in for it.
settings-security|Settings / Security|setup|SettingsSecurity|Signing in, sessions and rights.
`,
  'Complete examples': `
research-agent|Research agent|examples/research-agent|ResearchAgent|One agent answers a question. You see its steps, tools, sources and the answer as it is written, and you can stop it.
multi-agent-dashboard|Multi agent dashboard|examples/multi-agent-dashboard|MultiAgentDashboard|Five agents at work: who does what, what it costs, and which runs need you.
approval-workflow|Approval workflow|examples/approval-workflow|ApprovalWorkflow|A workflow stops before mail goes out. Nothing is sent until you approve, and every answer stays on record.
developer-console|Developer console|examples/developer-console|DeveloperConsole|Find out why a run was slow or failed: trace, events, logs, requests.
mobile-assistant|Mobile AI assistant|examples/mobile-assistant|MobileAssistant|Chat, runs and agents on a phone. Approvals rise from the bottom, near the thumb.
desktop-workspace|Desktop agent workspace|examples/desktop-workspace|DesktopWorkspace|Runs, conversation and workflow side by side, in panels that you can resize.
`,
};
