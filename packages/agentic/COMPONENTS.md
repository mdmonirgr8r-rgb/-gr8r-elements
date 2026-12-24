# Components

141 components, version 2.0.0. This file is made by `npm run generate`.

## Agent orchestration

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Agent Avatar](/components/agent-avatar) | A square picture for an agent, with a notch where its state sits. People are round, agents are square. | `AgentAvatar` from `agent-avatar` | Default, Without status, Waiting, Failed, Small |
| [Agent Profile](/components/agent-profile) | Everything about one agent: what it is for, what it may use, how it does. | `AgentProfile` from `agent-profile` | Default, Long name |
| [Agent Identity Card](/components/agent-identity-card) | Who an agent is, on two lines. Can be a choice in a list. | `AgentIdentityCard` from `agent-profile` | Default, Selected, Long name |
| [Agent Status](/components/agent-status) | The state of an agent in words, with the mark that is used everywhere. | `AgentStatus, StatusGlyph` from `agent-status` | Default, Thinking, Waiting for you, Paused, Done, Warning, Failed, Cancelled, Own words |
| [Agent Status Capsule](/components/agent-status-capsule) | Name, state and time in one line, for headers and tight places. | `AgentStatusCapsule` from `agent-status` | Default, Waiting for you, Long text |
| [Agent Presence](/components/agent-presence) | A dot and a word: online, busy, away. | `AgentPresence` from `agent-avatar` | Default, Idle, Done |
| [Agent Switcher](/components/agent-switcher) | Changes the agent you talk to. Gets a search field when there are many. | `AgentSwitcher` from `agent-switcher` | Default, With search |
| [Agent Group](/components/agent-group) | Several agents in a row. The ones that do not fit are counted. | `AgentGroup` from `agent-avatar` | Default, All of them, Small |
| [Agent Activity Log](/components/agent-activity) | Who did what, newest first. | `AgentActivity` from `agent-activity` | Default, Empty |
| [Agent Badge](/components/agent-badge) | A tinted state label for tables and cards. | `AgentBadge` from `agent-status` | Default, Thinking, Waiting, Done, Failed, Cancelled |
| [Agent Assignment](/components/agent-assignment) | Who works on what, and who asked for it. | `AgentAssignment` from `agent-profile` | Default, Long task, Nobody asked |
| [Agent Timeline](/components/agent-timeline) | What an agent did, step by step. Long runs fold their finished middle. | `AgentTimeline` from `agent-timeline` | Default, Failed, Many steps, Compact |
| [Agent Execution Card](/components/agent-execution-card) | One run of one agent: goal, progress, time, steps, and how to stop it. | `AgentExecutionCard` from `agent-execution-card` | Default, Waiting for you, Paused, Failed, Done, Long title |
| [Agent Thinking](/components/agent-thinking) | The agent is choosing what to do. | `AgentThinking` from `agent-state` | Default, Without agent, Long text |
| [Agent Working](/components/agent-working) | The agent is doing something now. | `AgentWorking` from `agent-state` | Default, Long text |
| [Agent Completed](/components/agent-completed) | The agent is done, with the result in one sentence. | `AgentCompleted` from `agent-state` | Default, Without button |
| [Agent Failed](/components/agent-failed) | What went wrong and the next step. Read aloud at once. | `AgentFailed` from `agent-state` | Default, Trying again, Many lines |
| [Agent Waiting](/components/agent-waiting) | The agent cannot go on without a person. | `AgentWaiting` from `agent-state` | Default, Long text |
| [Agent Handoff](/components/agent-handoff) | Work passes from one agent to the next, with the reason and what is passed on. | `AgentHandoff` from `agent-handoff` | Default, Moving, Not started |
| [Agent Task](/components/agent-task) | One task with its state. Can hold smaller tasks. | `AgentTask` from `agent-execution-card` | Default, Done, Failed, Cancelled, Long title |
| [Agent Progress](/components/agent-progress) | One block for each step, so 3 steps and 30 steps look different. | `AgentProgress` from `agent-execution-card` | Default, Failed, Many steps |
| [Execution History](/components/execution-history) | Earlier runs. Each one opens to its steps. | `AgentExecutionHistory` from `agent-timeline` | Default, Empty |
| [Agent Network](/components/agent-network) | Agents and who talks to whom, around the one with most links. | `AgentNetwork` from `agent-workflow` | Default |
| [Agent Graph](/components/agent-graph) | Any relations, laid out from top to bottom, to read and explore. | `AgentGraph` from `agent-workflow` | Default, Sideways |
| [Agent Router](/components/agent-routing) | Which agent gets a request, and why. | `AgentRouting` from `agent-routing` | Default, Still choosing, Long request |
| [Agent Dependencies](/components/agent-dependencies) | What waits for what. Names the part that blocks. | `AgentDependencies` from `agent-routing` | Default, Blocked, Free to go on |
| [Agent Crew](/components/agent-collaboration) | One goal, several agents, and what each one does. | `AgentCollaboration` from `agent-routing` | Default, Long goal |
| [Mobile Agent Timeline](/components/mobile-agent-timeline) | The running step and a bar of all steps. Opens on a tap. | `MobileAgentTimeline` from `agent-timeline` | Default, Failed, Long title |
| [Compact Execution Card](/components/compact-execution-card) | A run in one row. | `CompactExecutionCard` from `agent-execution-card` | Default, Failed, Done, Long title |

## Conversation

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Agent Response](/components/agent-response) | A complete answer: reasoning, work, text, sources and actions. | `AgentResponse` from `agent-response` | Default, Thinking, Writing, Failed, Stopped |
| [AI Chat Interface](/components/chat-interface) | A whole conversation. It follows new text until you scroll up, and it does not know who answers. | `ChatInterface` from `chat` | Default, Empty, Failed |
| [User Message](/components/user-message) | What a person wrote, with files. | `UserMessage` from `chat` | Default, With a file, Long text, One long word |
| [Agent Message](/components/agent-message) | What an agent wrote, while it thinks, writes, stops or fails. | `AgentMessage` from `chat` | Default, Thinking, Writing, Failed, Stopped, Long text |
| [Response Stream](/components/streaming-text) | Text that is drawn while it arrives, with lists, links and code blocks. | `StreamingText` from `streaming-text` | Default, Paused |
| [Thinking Loader](/components/thinking-indicator) | One line that says what the agent thinks about. | `ThinkingIndicator` from `thinking-indicator` | Default, Long text |
| [Reasoning Summary](/components/reasoning-summary) | How an answer came about, closed until someone asks. | `ReasoningSummary` from `thinking-indicator` | Default, Closed, Thinking |
| [Prompt Input](/components/prompt-input) | The field for a message: files, drop, paste, tools, send and stop. | `PromptInput` from `prompt-input` | Default, Plain, Running, Disabled |
| [Prompt Suggestions](/components/prompt-suggestions) | Things to ask, for people who do not know where to begin. | `PromptSuggestions` from `prompt-input` | Default, Stacked |
| [Attachment Preview](/components/attachment-preview) | A file with its size, progress or error. The ending of the name always stays visible. | `AttachmentPreview` from `prompt-input` | Default, Uploading, Failed, Picture |
| [Citation Card](/components/citation-card) | A source with the passage that was used. | `CitationCard` from `citation-card` | Default, Without passage |
| [Message Actions](/components/message-actions) | Copy, write again and feedback under an answer. | `MessageActions` from `message-actions` | Default, Copy only |
| [Regenerate](/components/regenerate) | Asks for the answer again. | `Regenerate` from `message-actions` | Default, Icon only, Running |
| [Copy Response](/components/copy-response) | Copies an answer and says that it did. | `CopyResponse` from `message-actions` | Default |
| [Feedback](/components/feedback) | Thumb up or down, and what was wrong. | `Feedback` from `message-actions` | Default, Helpful, Not helpful |

## Human in the loop

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Approval Card](/components/approval-card) | An agent asks before it acts, with the exact facts that are approved. | `ApprovalCard` from `approval` | Default, Approved, Rejected, Cannot be undone, Long title |
| [Permission Request](/components/permission-request) | Access to something: once, always or not. Says what it does not include. | `PermissionRequest` from `approval` | Default, Ask every time |
| [Action Confirmation](/components/action-confirmation) | The last question before something happens. A dialog on large screens, a sheet on phones. | `ActionConfirmation` from `action-confirmation` | Default, Write to confirm |
| [Review Card](/components/review-card) | A person reads the result of an agent before it is used. | `ReviewCard` from `approval` | Default, Accepted, Sent back |
| [Approve and Reject](/components/approve-reject) | Two answers of equal size. Nothing is chosen in advance. | `ApproveReject` from `approval` | Default, Disabled |
| [Risk Indicator](/components/risk-indicator) | How bad it is when this goes wrong, in four steps and a word. | `RiskIndicator` from `approval` | Default, Low, High, Cannot be undone |
| [Execution Confirmation](/components/execution-confirmation) | A button that has to be held. With the keyboard, a second press confirms. | `ExecutionConfirmation` from `action-confirmation` | Default, Disabled |
| [Decision Card](/components/agent-decision) | What an agent decided, why, and what it turned down. | `AgentDecision` from `human-review` | Default, Only the choice, Long choice |
| [Human Review Timeline](/components/human-review-timeline) | Who asked, who answered, and when. | `HumanReviewTimeline` from `human-review` | Default, Still open |

## Reasoning and decisions

| Component | What it is | Import | States |
| --- | --- | --- | --- |


## Memory and context

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Context Indicator](/components/context-indicator) | How full the context window is. | `ContextIndicator` from `prompt-input` | Default, Getting full, Almost full, Compact |

## Models and inference

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Agent Model Indicator](/components/agent-model-indicator) | The model behind an agent and how full its context is. | `AgentModelIndicator` from `agent-status` | Default, Name only, Long name |
| [Model Comparison](/components/model-comparison) | Your own measurements, model by model. | `ModelComparison` from `agent-analytics` | Default |

## Tools and integrations

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Tool Call Card](/components/tool-call-card) | Any tool call: name, state, what went in and what came out. | `ToolCallCard` from `tool-call` | Default, Closed, Running, Failed |
| [Tool Execution](/components/tool-execution) | A running call on one line, with a way to stop it. | `ToolExecution` from `tool-call` | Default, Done, Failed |
| [Tool Input](/components/tool-input) | What went into a tool. | `ToolInput` from `tool-call` | Default |
| [Tool Output](/components/tool-output) | What came back, as data or as plain text. | `ToolOutput` from `tool-call` | Default, Plain text, Large data |
| [Function Call](/components/function-call) | A call written like code: name and arguments. | `FunctionCall` from `tool-call` | Default, Open, Running |
| [API Call](/components/api-call) | A call to a web API with method and address. | `ApiCall` from `tool-call` | Default, Open, Running |
| [MCP Tool Card](/components/mcp-tool-card) | A call to an MCP server, with room for allow and deny. | `McpToolCard` from `tool-call` | Default, Running, Failed |
| [Tool Error](/components/tool-error) | What failed, the code, and a way to run it again. | `ToolError` from `tool-call` | Default, Trying again, Many lines |
| [Tool Result](/components/tool-result) | The meaning of a result first, its data on request. | `ToolResult` from `tool-call` | Default, Needs a look, Without data |
| [Tool Activity](/components/tool-execution-timeline) | All calls of a run in order. Each one opens to its data. | `ToolExecutionTimeline` from `tool-call` | Default, Failed |
| [JSON Input Viewer](/components/json-input-viewer) | Arguments as a tree or as text. | `JsonInputViewer` from `tool-call` | Default |
| [JSON Output Viewer](/components/json-output-viewer) | A result as a tree or as text. Large lists arrive in parts. | `JsonOutputViewer` from `tool-call` | Default, Large data |
| [JSON Viewer](/components/json-viewer) | Data as a tree or as text, with search. | `JsonViewer` from `json-viewer` | Default, As text, Large data |
| [JSON Tree](/components/json-tree) | Data that opens level by level. | `JsonTree` from `json-viewer` | Default, Closed, With a search |
| [Terminal](/components/terminal) | Commands and what they printed. It never runs anything. | `Terminal` from `terminal` | Default, Running, Failed |
| [Log Viewer](/components/log-viewer) | Logs with levels and search. Only the lines in view are drawn. | `LogViewer` from `log-viewer` | Default, Empty |
| [Event Inspector](/components/event-inspector) | Events beside their content. | `EventInspector` from `event-inspector` | Default, Empty |
| [API Request Viewer](/components/api-request-viewer) | A request, also as a curl command. Secret headers stay hidden. | `ApiRequestViewer` from `api-viewer` | Default, Without body |
| [API Response Viewer](/components/api-response-viewer) | Status, time, headers and body of a response. | `ApiResponseViewer` from `api-viewer` | Default, Not found |
| [SDK Examples](/components/sdk-examples) | The same call in several languages. | `SdkExamples` from `code-block` | Default |

## Workflow and automation

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Flow Builder](/components/agent-workflow) | A canvas for steps: pan, zoom, pinch, select, move and connect, also with the keyboard. A list on phones. | `AgentWorkflow` from `agent-workflow` | Default, Read only, As a list |
| [Workflow Node](/components/workflow-node) | One step, on a canvas or on its own. | `WorkflowNode` from `agent-workflow` | Default, Selected, Waiting, Failed, Long title |
| [Workflow Edge](/components/workflow-edge) | The line between two steps. It moves while work passes along. | `WorkflowEdge` from `agent-workflow` | Default, Open, Done, Failed, Cancelled, Selected |
| [Workflow Branch](/components/workflow-branch) | One question and several ways. The way that was taken is marked. | `WorkflowBranch` from `workflow-patterns` | Default, Other way, Not decided |
| [Conditional Flow](/components/conditional-flow) | The rules behind a decision, each with the value that was found. | `ConditionalFlow` from `workflow-patterns` | Default, Not true, Not checked yet |
| [Parallel Execution](/components/parallel-execution) | Several tasks at the same time, joined at the end. | `ParallelExecution` from `workflow-patterns` | Default, All done, One failed, First is enough |
| [Sequential Execution](/components/sequential-execution) | Tasks one after the other, side by side when there is room. | `SequentialExecution` from `workflow-patterns` | Default, Waiting, Failed |
| [Execution Playback](/components/execution-playback) | Plays a finished run again on its workflow. | `ExecutionPlayback` from `execution-playback` | Default |
| [Workflow Minimap](/components/workflow-minimap) | The whole workflow in small. Drag to move the view. | `WorkflowMinimap` from `agent-workflow` | Default |

## Analytics

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Metric Card](/components/metric-card) | A number, how it changed, and its course. | `MetricCard, NumberRoll` from `metric` | Default, Loading, Large number, Down |
| [KPI Card](/components/kpi-card) | A number and the goal it should reach. | `KpiCard` from `metric` | Default, On target |
| [Line Chart](/components/line-chart) | Change over time, with a limit line when you need one. | `LineChart` from `chart` | Default, With a limit, Loading, Empty |
| [Area Chart](/components/area-chart) | Parts of a whole over time. | `AreaChart` from `chart` | Default, Side by side |
| [Bar Chart](/components/bar-chart) | Amounts beside or on top of each other. | `BarChart` from `chart` | Default, Stacked |
| [Donut Chart](/components/donut-chart) | Shares with the total in the middle. | `DonutChart` from `pie-chart` | Default |
| [Pie Chart](/components/pie-chart) | Shares of a whole. More than six parts are folded into one. | `PieChart` from `pie-chart` | Default, Many parts |
| [Activity Heatmap](/components/activity-heatmap) | When agents work most, by day and hour. | `ActivityHeatmap` from `heatmap` | Default |
| [Agent Performance](/components/agent-performance) | Agents beside each other, by one measure at a time. | `AgentPerformance` from `agent-analytics` | Default, Loading |
| [Token Usage](/components/token-usage) | Input, output and cache over time. | `TokenUsage` from `agent-analytics` | Default, Loading |
| [Cost Tracking](/components/cost-tracking) | What was spent so far, against the budget. | `CostTracking` from `agent-analytics` | Default, Over budget |
| [Latency Monitoring](/components/latency-monitoring) | The usual response time and the slowest five percent. | `LatencyMonitoring` from `agent-analytics` | Default |
| [Execution Analytics](/components/execution-analytics) | Runs over time and how they ended. | `ExecutionAnalytics` from `agent-analytics` | Default, Loading |
| [Error Distribution](/components/error-distribution) | Which errors happen most. | `ErrorDistribution` from `agent-analytics` | Default, No errors |
| [Trace Waterfall](/components/execution-trace) | Where the time of a run went. | `ExecutionTrace` from `execution-trace` | Default, Empty |

## Core UI

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Code Block](/components/code-block) | Code with colors, line numbers, marked lines, wrap and copy. | `CodeBlock` from `code-block` | Default, Marked line, Wrapped |
| [Syntax Highlighting](/components/syntax-highlight) | Only the colored code, for use inside other components. | `SyntaxHighlight` from `code-block` | Default, JSON, Python, Shell |
| [Code Tabs](/components/code-tabs) | Several files in one place. | `CodeTabs` from `code-block` | Default |
| [Copy Command](/components/copy-command) | One line for the terminal, for four package managers. | `CopyCommand` from `code-block` | Default, One line |
| [Button](/components/button) | The main control. Five looks, three sizes. | `Button` from `button` | Default, Loading, Disabled |
| [Icon Button](/components/icon-button) | A button that shows only an icon. The name is required. | `IconButton` from `button` | Default, Loading, Disabled |
| [Text Field](/components/input) | One line of text, with label, hint and error through Field. | `Input, Field` from `input` | Default, Error, Disabled |
| [Text Area](/components/textarea) | Several lines. Grows with the text. | `Textarea` from `input` | Default, Disabled |
| [Select](/components/select) | One choice from a short list. | `Select` from `select` | Default, Disabled |
| [Combobox](/components/combobox) | One choice from a long list that filters while you type. | `Combobox` from `combobox` | Default, Loading, Disabled |
| [Dropdown Menu](/components/dropdown) | Actions behind a button. | `Dropdown` from `menu` | Default |
| [Dialog](/components/dialog) | A question or form above the page. Rises from the bottom on phones. | `Dialog, DialogClose` from `dialog` | Default |
| [Popover](/components/popover) | More details beside a control. | `Popover` from `popover` | Default |
| [Tooltip](/components/tooltip) | A short explanation on hover and focus. | `Tooltip` from `tooltip` | Default |
| [Tabs](/components/tabs) | Views of the same thing, and a control for a few settings. | `Tabs, Segmented` from `tabs` | Default, Segmented |
| [Badge](/components/badge) | A short label. | `Badge` from `badge` | Default, Long text |
| [Avatar](/components/avatar) | A person, as a picture or initials. | `Avatar` from `avatar` | Default |
| [Card](/components/card) | The container of the library. | `Card` from `card` | Default, Without description |
| [Data Table](/components/table) | A sortable table that becomes a list in a narrow box. | `Table` from `table` | Default, Empty |
| [Context Menu](/components/menu) | Actions on right click, the menu key or a long press. | `Menu` from `menu` | Default |
| [Toaster](/components/toast) | A message that comes and goes. Errors stay until they are closed. | `Toaster, toast` from `toast` | Default |
| [Progress Bar](/components/progress) | How far something is, or that it goes on. | `Progress` from `progress` | Default, End not known, Done |
| [Skeleton](/components/skeleton) | Holds the place of content that is loading. | `Skeleton` from `skeleton` | Default |
| [Empty State](/components/empty-state) | What to do when there is nothing yet. | `EmptyState` from `empty-state` | Default |
| [Error State](/components/error-state) | What went wrong and a way on. | `ErrorState` from `empty-state` | Default, Trying again |
| [Command Menu](/components/command-menu) | Finds any action by name. | `CommandMenu` from `command-menu` | Default |
| [Navigation](/components/navigation) | Links in groups. Works with the link of your router. | `Navigation` from `navigation` | Default, Icons only |
| [Pagination](/components/pagination) | Page numbers, or "3 of 12" in a narrow box. | `Pagination` from `pagination` | Default, First page, One page |
| [Switch](/components/switch) | Turns a setting on or off at once. | `Switch` from `switch` | Default, Off, Disabled |
| [Collapsible](/components/collapsible) | One line that opens to more. | `Collapsible` from `collapsible` | Default, Closed |
| [Error Boundary](/components/error-boundary) | Keeps one broken part from taking the page with it. | `ErrorBoundary` from `error-boundary` | Default |
| [Icon](/components/icon) | 120 line icons drawn by Gr8r Studio. | `Icon` from `icon` | Default |
| [Desktop Sidebar](/components/desktop-sidebar) | The column of a desktop app. Folds to a rail of icons. | `DesktopSidebar` from `navigation` | Default, Icons only |
| [Mobile Navigation](/components/mobile-navigation) | Main pages along the bottom of a phone, the rest behind a button. | `MobileNavigation` from `navigation` | Default, Without more |
| [Command Palette](/components/command-palette) | Pages and actions behind Ctrl K. | `CommandPalette` from `command-menu` | Default |
| [Bottom Sheet](/components/bottom-sheet) | Rises from the bottom at any size. | `BottomSheet` from `dialog` | Default |
| [Mobile Dialog](/components/mobile-dialog) | Fills a phone screen, a normal dialog on large ones. | `MobileDialog` from `dialog` | Default |
| [Drawer](/components/drawer) | Slides in from the side, for details. | `Drawer` from `dialog` | Default |
| [Resizable](/components/resizable-panels) | Panels with borders that can be dragged. One at a time in a narrow box. | `ResizablePanels` from `resizable-panels` | Default |
| [Responsive Toolbar](/components/responsive-toolbar) | Shows the actions that fit. The rest move into a menu. | `ResponsiveToolbar` from `toolbar` | Default, Icons only |
| [Floating Action Button](/components/floating-action-button) | The main action of a phone screen, near the thumb. | `FloatingActionButton` from `toolbar` | Default, With text |

## Security and trust

| Component | What it is | Import | States |
| --- | --- | --- | --- |

