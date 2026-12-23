/** What is in the library. Props, dependencies, states and examples are not written here: scripts/registry.ts reads them from the code. */
export const VERSION = '1.0.0';
export const CATEGORIES = {
  identity: 'Agent identity',
  execution: 'Execution',
  orchestration: 'Orchestration',
  conversation: 'Conversation',
  tools: 'Tool calling',
  review: 'Human in the loop',
  charts: 'Charts',
  developer: 'Developer',
  core: 'Core',
  patterns: 'Desktop and mobile',
} as const;
export type Category = keyof typeof CATEGORIES;
export interface Entry {
  id: string;
  name: string;
  category: Category;
  source: string;
  exports: string[];
  description: string;
  since: string;
  /** Set when a component is on its way out. */ deprecated?: { since: string; use: string };
}

const T: Record<Category, string> = {
  identity: `
agent-avatar|Agent Avatar|agent-avatar|AgentAvatar|A square picture for an agent, with a notch where its state sits. People are round, agents are square.
agent-profile|Agent Profile|agent-profile|AgentProfile|Everything about one agent: what it is for, what it may use, how it does.
agent-identity-card|Agent Identity Card|agent-profile|AgentIdentityCard|Who an agent is, on two lines. Can be a choice in a list.
agent-status|Agent Status|agent-status|AgentStatus,StatusGlyph|The state of an agent in words, with the mark that is used everywhere.
agent-status-capsule|Agent Status Capsule|agent-status|AgentStatusCapsule|Name, state and time in one line, for headers and tight places.
agent-presence|Agent Presence|agent-avatar|AgentPresence|A dot and a word: online, busy, away.
agent-switcher|Agent Switcher|agent-switcher|AgentSwitcher|Changes the agent you talk to. Gets a search field when there are many.
agent-group|Agent Group|agent-avatar|AgentGroup|Several agents in a row. The ones that do not fit are counted.
agent-activity|Agent Activity|agent-activity|AgentActivity|Who did what, newest first.
agent-badge|Agent Badge|agent-status|AgentBadge|A tinted state label for tables and cards.
agent-assignment|Agent Assignment|agent-profile|AgentAssignment|Who works on what, and who asked for it.
agent-model-indicator|Agent Model Indicator|agent-status|AgentModelIndicator|The model behind an agent and how full its context is.`,
  execution: `
agent-timeline|Agent Timeline|agent-timeline|AgentTimeline|What an agent did, step by step. Long runs fold their finished middle.
agent-execution-card|Agent Execution Card|agent-execution-card|AgentExecutionCard|One run of one agent: goal, progress, time, steps, and how to stop it.
agent-thinking|Agent Thinking|agent-state|AgentThinking|The agent is choosing what to do.
agent-working|Agent Working|agent-state|AgentWorking|The agent is doing something now.
agent-completed|Agent Completed|agent-state|AgentCompleted|The agent is done, with the result in one sentence.
agent-failed|Agent Failed|agent-state|AgentFailed|What went wrong and the next step. Read aloud at once.
agent-waiting|Agent Waiting|agent-state|AgentWaiting|The agent cannot go on without a person.
agent-handoff|Agent Handoff|agent-handoff|AgentHandoff|Work passes from one agent to the next, with the reason and what is passed on.
agent-task|Agent Task|agent-execution-card|AgentTask|One task with its state. Can hold smaller tasks.
agent-response|Agent Response|agent-response|AgentResponse|A complete answer: reasoning, work, text, sources and actions.
agent-progress|Agent Progress|agent-execution-card|AgentProgress|One block for each step, so 3 steps and 30 steps look different.
execution-history|Execution History|agent-timeline|AgentExecutionHistory|Earlier runs. Each one opens to its steps.`,
  orchestration: `
agent-network|Agent Network|agent-workflow|AgentNetwork|Agents and who talks to whom, around the one with most links.
agent-graph|Agent Graph|agent-workflow|AgentGraph|Any relations, laid out from top to bottom, to read and explore.
agent-workflow|Agent Workflow|agent-workflow|AgentWorkflow|A canvas for steps: pan, zoom, pinch, select, move and connect, also with the keyboard. A list on phones.
workflow-node|Workflow Node|agent-workflow|WorkflowNode|One step, on a canvas or on its own.
workflow-edge|Workflow Edge|agent-workflow|WorkflowEdge|The line between two steps. It moves while work passes along.
workflow-branch|Workflow Branch|workflow-patterns|WorkflowBranch|One question and several ways. The way that was taken is marked.
conditional-flow|Conditional Flow|workflow-patterns|ConditionalFlow|The rules behind a decision, each with the value that was found.
parallel-execution|Parallel Execution|workflow-patterns|ParallelExecution|Several tasks at the same time, joined at the end.
sequential-execution|Sequential Execution|workflow-patterns|SequentialExecution|Tasks one after the other, side by side when there is room.
agent-routing|Agent Routing|agent-routing|AgentRouting|Which agent gets a request, and why.
agent-dependencies|Agent Dependencies|agent-routing|AgentDependencies|What waits for what. Names the part that blocks.
agent-collaboration|Agent Collaboration|agent-routing|AgentCollaboration|One goal, several agents, and what each one does.
execution-playback|Execution Playback|execution-playback|ExecutionPlayback|Plays a finished run again on its workflow.
workflow-minimap|Workflow Minimap|agent-workflow|WorkflowMinimap|The whole workflow in small. Drag to move the view.`,
  conversation: `
chat-interface|AI Chat Interface|chat|ChatInterface|A whole conversation. It follows new text until you scroll up, and it does not know who answers.
user-message|User Message|chat|UserMessage|What a person wrote, with files.
agent-message|Agent Message|chat|AgentMessage|What an agent wrote, while it thinks, writes, stops or fails.
streaming-text|Streaming Text|streaming-text|StreamingText|Text that is drawn while it arrives, with lists, links and code blocks.
thinking-indicator|Thinking Indicator|thinking-indicator|ThinkingIndicator|One line that says what the agent thinks about.
reasoning-summary|Reasoning Summary|thinking-indicator|ReasoningSummary|How an answer came about, closed until someone asks.
prompt-input|Prompt Input|prompt-input|PromptInput|The field for a message: files, drop, paste, tools, send and stop.
prompt-suggestions|Prompt Suggestions|prompt-input|PromptSuggestions|Things to ask, for people who do not know where to begin.
attachment-preview|Attachment Preview|prompt-input|AttachmentPreview|A file with its size, progress or error. The ending of the name always stays visible.
citation-card|Citation Card|citation-card|CitationCard|A source with the passage that was used.
message-actions|Message Actions|message-actions|MessageActions|Copy, write again and feedback under an answer.
regenerate|Regenerate|message-actions|Regenerate|Asks for the answer again.
copy-response|Copy Response|message-actions|CopyResponse|Copies an answer and says that it did.
feedback|Feedback|message-actions|Feedback|Thumb up or down, and what was wrong.
context-indicator|Context Indicator|prompt-input|ContextIndicator|How full the context window is.`,
  tools: `
tool-call-card|Tool Call Card|tool-call|ToolCallCard|Any tool call: name, state, what went in and what came out.
tool-execution|Tool Execution|tool-call|ToolExecution|A running call on one line, with a way to stop it.
tool-input|Tool Input|tool-call|ToolInput|What went into a tool.
tool-output|Tool Output|tool-call|ToolOutput|What came back, as data or as plain text.
function-call|Function Call|tool-call|FunctionCall|A call written like code: name and arguments.
api-call|API Call|tool-call|ApiCall|A call to a web API with method and address.
mcp-tool-card|MCP Tool Card|tool-call|McpToolCard|A call to an MCP server, with room for allow and deny.
tool-error|Tool Error|tool-call|ToolError|What failed, the code, and a way to run it again.
tool-result|Tool Result|tool-call|ToolResult|The meaning of a result first, its data on request.
tool-execution-timeline|Tool Execution Timeline|tool-call|ToolExecutionTimeline|All calls of a run in order. Each one opens to its data.
json-input-viewer|JSON Input Viewer|tool-call|JsonInputViewer|Arguments as a tree or as text.
json-output-viewer|JSON Output Viewer|tool-call|JsonOutputViewer|A result as a tree or as text. Large lists arrive in parts.`,
  review: `
approval-card|Approval Card|approval|ApprovalCard|An agent asks before it acts, with the exact facts that are approved.
permission-request|Permission Request|approval|PermissionRequest|Access to something: once, always or not. Says what it does not include.
action-confirmation|Action Confirmation|action-confirmation|ActionConfirmation|The last question before something happens. A dialog on large screens, a sheet on phones.
review-card|Review Card|approval|ReviewCard|A person reads the result of an agent before it is used.
approve-reject|Approve and Reject|approval|ApproveReject|Two answers of equal size. Nothing is chosen in advance.
risk-indicator|Risk Indicator|approval|RiskIndicator|How bad it is when this goes wrong, in four steps and a word.
execution-confirmation|Execution Confirmation|action-confirmation|ExecutionConfirmation|A button that has to be held. With the keyboard, a second press confirms.
agent-decision|Agent Decision|human-review|AgentDecision|What an agent decided, why, and what it turned down.
human-review-timeline|Human Review Timeline|human-review|HumanReviewTimeline|Who asked, who answered, and when.`,
  charts: `
metric-card|Metric Card|metric|MetricCard,NumberRoll|A number, how it changed, and its course.
kpi-card|KPI Card|metric|KpiCard|A number and the goal it should reach.
line-chart|Line Chart|chart|LineChart|Change over time, with a limit line when you need one.
area-chart|Area Chart|chart|AreaChart|Parts of a whole over time.
bar-chart|Bar Chart|chart|BarChart|Amounts beside or on top of each other.
donut-chart|Donut Chart|pie-chart|DonutChart|Shares with the total in the middle.
pie-chart|Pie Chart|pie-chart|PieChart|Shares of a whole. More than six parts are folded into one.
activity-heatmap|Activity Heatmap|heatmap|ActivityHeatmap|When agents work most, by day and hour.
agent-performance|Agent Performance|agent-analytics|AgentPerformance|Agents beside each other, by one measure at a time.
token-usage|Token Usage|agent-analytics|TokenUsage|Input, output and cache over time.
cost-tracking|Cost Tracking|agent-analytics|CostTracking|What was spent so far, against the budget.
latency-monitoring|Latency Monitoring|agent-analytics|LatencyMonitoring|The usual response time and the slowest five percent.
execution-analytics|Execution Analytics|agent-analytics|ExecutionAnalytics|Runs over time and how they ended.
model-comparison|Model Comparison|agent-analytics|ModelComparison|Your own measurements, model by model.
error-distribution|Error Distribution|agent-analytics|ErrorDistribution|Which errors happen most.`,
  developer: `
code-block|Code Block|code-block|CodeBlock|Code with colors, line numbers, marked lines, wrap and copy.
syntax-highlight|Syntax Highlighting|code-block|SyntaxHighlight|Only the colored code, for use inside other components.
json-viewer|JSON Viewer|json-viewer|JsonViewer|Data as a tree or as text, with search.
json-tree|JSON Tree|json-viewer|JsonTree|Data that opens level by level.
terminal|Terminal|terminal|Terminal|Commands and what they printed. It never runs anything.
log-viewer|Log Viewer|log-viewer|LogViewer|Logs with levels and search. Only the lines in view are drawn.
event-inspector|Event Inspector|event-inspector|EventInspector|Events beside their content.
execution-trace|Execution Trace|execution-trace|ExecutionTrace|Where the time of a run went.
api-request-viewer|API Request Viewer|api-viewer|ApiRequestViewer|A request, also as a curl command. Secret headers stay hidden.
api-response-viewer|API Response Viewer|api-viewer|ApiResponseViewer|Status, time, headers and body of a response.
code-tabs|Code Tabs|code-block|CodeTabs|Several files in one place.
copy-command|Copy Command|code-block|CopyCommand|One line for the terminal, for four package managers.
sdk-examples|SDK Examples|code-block|SdkExamples|The same call in several languages.`,
  core: `
button|Button|button|Button|The main control. Five looks, three sizes.
icon-button|Icon Button|button|IconButton|A button that shows only an icon. The name is required.
input|Input|input|Input,Field|One line of text, with label, hint and error through Field.
textarea|Textarea|input|Textarea|Several lines. Grows with the text.
select|Select|select|Select|One choice from a short list.
combobox|Combobox|combobox|Combobox|One choice from a long list that filters while you type.
dropdown|Dropdown|menu|Dropdown|Actions behind a button.
dialog|Dialog|dialog|Dialog,DialogClose|A question or form above the page. Rises from the bottom on phones.
popover|Popover|popover|Popover|More details beside a control.
tooltip|Tooltip|tooltip|Tooltip|A short explanation on hover and focus.
tabs|Tabs|tabs|Tabs,Segmented|Views of the same thing, and a control for a few settings.
badge|Badge|badge|Badge|A short label.
avatar|Avatar|avatar|Avatar|A person, as a picture or initials.
card|Card|card|Card|The container of the library.
table|Table|table|Table|A sortable table that becomes a list in a narrow box.
menu|Menu|menu|Menu|Actions on right click, the menu key or a long press.
toast|Toast|toast|Toaster,toast|A message that comes and goes. Errors stay until they are closed.
progress|Progress Bar|progress|Progress|How far something is, or that it goes on.
skeleton|Skeleton|skeleton|Skeleton|Holds the place of content that is loading.
empty-state|Empty State|empty-state|EmptyState|What to do when there is nothing yet.
error-state|Error State|empty-state|ErrorState|What went wrong and a way on.
command-menu|Command Menu|command-menu|CommandMenu|Finds any action by name.
navigation|Navigation|navigation|Navigation|Links in groups. Works with the link of your router.
pagination|Pagination|pagination|Pagination|Page numbers, or "3 of 12" in a narrow box.
switch|Switch|switch|Switch|Turns a setting on or off at once.
collapsible|Collapsible|collapsible|Collapsible|One line that opens to more.
error-boundary|Error Boundary|error-boundary|ErrorBoundary|Keeps one broken part from taking the page with it.
icon|Icon|icon|Icon|120 line icons drawn by Gr8r Studio.`,
  patterns: `
desktop-sidebar|Desktop Sidebar|navigation|DesktopSidebar|The column of a desktop app. Folds to a rail of icons.
mobile-navigation|Mobile Navigation|navigation|MobileNavigation|Main pages along the bottom of a phone, the rest behind a button.
command-palette|Command Palette|command-menu|CommandPalette|Pages and actions behind Ctrl K.
bottom-sheet|Bottom Sheet|dialog|BottomSheet|Rises from the bottom at any size.
mobile-dialog|Mobile Dialog|dialog|MobileDialog|Fills a phone screen, a normal dialog on large ones.
drawer|Drawer|dialog|Drawer|Slides in from the side, for details.
resizable-panels|Resizable Panels|resizable-panels|ResizablePanels|Panels with borders that can be dragged. One at a time in a narrow box.
responsive-toolbar|Responsive Toolbar|toolbar|ResponsiveToolbar|Shows the actions that fit. The rest move into a menu.
floating-action-button|Floating Action Button|toolbar|FloatingActionButton|The main action of a phone screen, near the thumb.
mobile-agent-timeline|Mobile Agent Timeline|agent-timeline|MobileAgentTimeline|The running step and a bar of all steps. Opens on a tap.
compact-execution-card|Compact Execution Card|agent-execution-card|CompactExecutionCard|A run in one row.`,
};
export const entries: Entry[] = (Object.keys(T) as Category[]).flatMap((category) =>
  T[category]
    .trim()
    .split('\n')
    .map((l) => {
      const [id, name, source, ex, description] = l.split('|');
      return { id, name, category, source, exports: ex.split(','), description, since: '1.0.0' };
    }),
);

/** Behavior by source file: how it adapts, and how it works without a mouse or a screen. */
export const NOTES: Record<string, { responsive: string; a11y: string; keys?: Record<string, string> }> = {
  'agent-avatar': {
    responsive: 'Scales with `size`. A group counts the agents that do not fit.',
    a11y: 'Read as the name and the state. Set `decorative` when the name stands beside it, so it is not read twice.',
  },
  'agent-status': {
    responsive: 'Long text is cut at the end. The capsule is 44 px high under a finger.',
    a11y: 'Each state has its own shape, color and word, so color is never the only sign. The spinning ring stops with reduced motion.',
  },
  'agent-profile': {
    responsive: 'Below 448 px the picture stands above the text and the numbers use two columns.',
    a11y: 'The profile is an article with the name as its heading. Facts are a description list.',
  },
  'agent-switcher': {
    responsive: 'The list is at most as wide as the screen. The name of the chosen agent is cut, never the button.',
    a11y: 'The button says which agent is chosen. The chosen agent is marked with `aria-current`.',
    keys: { 'Enter, Space': 'Open the list, choose an agent', 'Up, Down': 'Move in the list', Escape: 'Close' },
  },
  'agent-activity': {
    responsive: 'Text wraps, the time stays on the right.',
    a11y: 'A list. Every time carries a machine readable date.',
  },
  'agent-timeline': {
    responsive: 'Clock times disappear below 448 px, durations stay. Runs with many steps fold.',
    a11y: 'An ordered list. The running step has `aria-current="step"`, and each title is followed by its state for screen readers.',
    keys: { 'Enter, Space': 'Open or select a step' },
  },
  'agent-execution-card': {
    responsive: 'Facts use two columns, four from 448 px. Use the compact card in lists and on phones.',
    a11y: 'State changes are announced politely. Pause, stop and retry are real buttons with names.',
  },
  'agent-state': {
    responsive: 'Buttons stand below the text and wrap.',
    a11y: 'A status region. A failure is an alert and is read at once.',
  },
  'agent-handoff': {
    responsive: 'The two agents stand below each other under 384 px, and the line turns.',
    a11y: 'One group that is read as "Handoff from A to B, done". Nothing pulses with reduced motion.',
  },
  'agent-response': {
    responsive: 'Sources stand side by side from 576 px.',
    a11y: 'Reasoning, answer and sources are read in that order.',
  },
  'agent-workflow': {
    responsive:
      'In a box narrower than 448 px the steps are shown as a list. The canvas can be opened there too, and answers to pinch and drag.',
    a11y: 'Everything that can be done by dragging can also be done with keys and buttons. Each step is read with its state and what follows.',
    keys: {
      'Arrow keys': 'Go to the nearest step in that direction',
      'Enter, Space': 'Select, or finish a connection',
      C: 'Start a connection from this step',
      '+ and -': 'Zoom',
      '0': 'Show everything',
      Escape: 'Stop connecting',
    },
  },
  'workflow-patterns': {
    responsive: 'Steps, lanes and branches stack in a narrow box and stand side by side in a wide one.',
    a11y: 'Ordered and unordered lists with states in words. Skipped ways keep readable contrast.',
  },
  'agent-routing': {
    responsive: 'Members use two columns from 512 px.',
    a11y: 'The chosen agent is marked with an icon that is read as "Chosen".',
  },
  'execution-playback': {
    responsive: 'The time line moves to its own row below 448 px.',
    a11y: 'The time line is a native slider. Every event is announced as it happens.',
    keys: { 'Left, Right': 'Move through time', Space: 'Play or pause, on the play button' },
  },
  chat: {
    responsive:
      'The column is at most 720 px wide. In a narrow box the agent name moves above the text. The field keeps clear of the home bar of a phone.',
    a11y: 'Messages are a log. While text arrives only "Writing an answer" is announced, then "Answer complete".',
    keys: { Enter: 'Send', 'Shift and Enter': 'New line' },
  },
  'streaming-text': {
    responsive: 'Long words and addresses break. Code scrolls inside its own block.',
    a11y: 'Announces start and end, not every word. HTML in the text is never run, and only web, mail and page links become links.',
  },
  'thinking-indicator': {
    responsive: 'One line that is cut at the end.',
    a11y: 'A status region. The time is hidden from screen readers.',
  },
  'prompt-input': {
    responsive: 'Text is 16 px on phones, so the browser does not zoom in. Buttons are 44 px under a finger.',
    a11y: 'The field has a name and says how Enter works. Enter does not send while a Japanese, Chinese or Korean word is being written.',
    keys: { Enter: 'Send', 'Shift and Enter': 'New line' },
  },
  'citation-card': {
    responsive: 'The passage is cut after three lines.',
    a11y: 'A link when the source has a web address, plain text otherwise.',
  },
  'message-actions': {
    responsive: 'Always visible, because touch screens have no hover.',
    a11y: 'The chosen thumb is marked as pressed. Copying is announced.',
  },
  'tool-call': {
    responsive: 'The duration hides below 320 px. Data scrolls inside its own box.',
    a11y: 'The card is read with kind, name and state. Errors are alerts.',
    keys: { 'Enter, Space': 'Open or close the details' },
  },
  approval: {
    responsive: 'Buttons fill two equal columns below 384 px. Labels stand above values.',
    a11y: 'No answer is chosen in advance, and nothing is approved by Enter alone. Once decided, the buttons are gone and the answer stays.',
  },
  'action-confirmation': {
    responsive: 'A sheet from the bottom on phones, a dialog above.',
    a11y: 'Focus stays inside and returns to the button. Holding has an equal for the keyboard: press twice within five seconds.',
    keys: { Escape: 'Cancel', Enter: 'Press the focused button' },
  },
  'human-review': {
    responsive: 'Text wraps, the time stays at the end of the line.',
    a11y: 'An ordered list. Round pictures are people, square ones are agents, and the name is always written.',
  },
  metric: {
    responsive: 'The small course hides below 180 px.',
    a11y: 'Screen readers hear the final number, not the counting. "Up" and "Down" are read with the change.',
  },
  chart: {
    responsive: 'Drawn at the real width. Labels on the axis thin out when there is less room.',
    a11y: 'Every chart can be shown as a table. Colors were checked for color blindness in both themes, and the values can be read with the arrow keys.',
    keys: { 'Left, Right': 'Read the values', Escape: 'Stop reading' },
  },
  'pie-chart': {
    responsive: 'The list of parts moves below the circle under 384 px.',
    a11y: 'All shares are in the name of the picture, in the list, and in the table.',
  },
  heatmap: {
    responsive: 'Cells share the width. Labels on the axis thin out.',
    a11y: 'One color from light to strong. Values can be read with the arrow keys or in the table.',
    keys: { 'Arrow keys': 'Read the cells' },
  },
  'agent-analytics': {
    responsive: 'Tiles and groups of bars stack in a narrow box.',
    a11y: 'The same frame as all charts: a table is one press away.',
  },
  'code-block': {
    responsive: 'Long lines scroll, or wrap when you choose so.',
    a11y: 'The code can be focused and scrolled with the keyboard. Copying is announced.',
  },
  'json-viewer': {
    responsive: 'Long values break. Text of more than 240 characters opens on request.',
    a11y: 'A tree whose branches are buttons with an open or closed state.',
    keys: { 'Enter, Space': 'Open or close a branch' },
  },
  terminal: {
    responsive: 'Lines wrap in place of scrolling sideways.',
    a11y: 'A log region that can be focused and scrolled.',
  },
  'log-viewer': {
    responsive: 'Time and source hide in a narrow box. They are shown when a line is opened.',
    a11y: 'A list box. Levels are written, not only colored.',
    keys: { 'Up, Down': 'Go from line to line' },
  },
  'event-inspector': {
    responsive:
      'List and content stand side by side from 576 px. Below that, content replaces the list, with a way back.',
    a11y: 'The open event is marked with `aria-current`.',
  },
  'execution-trace': {
    responsive: 'In a narrow box each bar moves below its name.',
    a11y: 'Each part is a button that tells start and share in words.',
  },
  'api-viewer': {
    responsive: 'Addresses break at any place.',
    a11y: 'Headers are a description list. Values of secret headers are never shown.',
  },
  button: {
    responsive: 'At least 44 px high under a finger.',
    a11y: 'A native button. `loading` keeps the width, sets `aria-busy` and blocks presses.',
    keys: { 'Enter, Space': 'Press' },
  },
  input: {
    responsive: 'Text is 16 px on phones, so the browser does not zoom in.',
    a11y: 'Field connects label, hint and error. The border has less than 3:1 contrast by default and gets stronger when the device asks for more contrast.',
  },
  select: {
    responsive: 'The list keeps inside the screen. Items are 44 px high under a finger.',
    a11y: 'Built on Radix Select.',
    keys: { 'Enter, Space': 'Open and choose', 'Up, Down': 'Move', Letters: 'Jump to an item', Escape: 'Close' },
  },
  combobox: {
    responsive: 'The list is as wide as the field.',
    a11y: 'Follows the combobox pattern with an active descendant: focus stays in the field.',
    keys: { 'Up, Down': 'Move', Enter: 'Choose', Escape: 'Close' },
  },
  menu: {
    responsive: 'Keeps inside the screen. A long press opens the context menu on touch screens.',
    a11y: 'Built on Radix menus.',
    keys: { 'Up, Down': 'Move', Enter: 'Run the action', Escape: 'Close' },
  },
  dialog: {
    responsive: 'Rises from the bottom on phones, where the buttons fill the width and stack.',
    a11y: 'Built on Radix Dialog. Focus stays inside and returns when it closes.',
    keys: { Escape: 'Close', Tab: 'Next control inside' },
  },
  popover: {
    responsive: 'Never wider than the screen. Turns to the side with room.',
    a11y: 'Built on Radix Popover. The panel has a name.',
    keys: { Escape: 'Close' },
  },
  tooltip: {
    responsive: 'Does not show on touch screens. Never put anything important in it.',
    a11y: 'Also shows on keyboard focus.',
    keys: { Escape: 'Hide' },
  },
  tabs: {
    responsive: 'The bar scrolls sideways when there are more tabs than room.',
    a11y: 'Tabs are built on Radix. The segmented control is a radio group.',
    keys: { 'Left, Right': 'Change the view' },
  },
  badge: { responsive: 'Long text is cut at the end.', a11y: 'Plain text. The color only repeats what the word says.' },
  avatar: { responsive: 'Scales with `size`.', a11y: 'Read as the name of the person.' },
  card: {
    responsive: 'It is the container that components inside measure.',
    a11y: 'A section, article or div. The title is a heading.',
  },
  table: {
    responsive: 'Below 448 px each row becomes a small list.',
    a11y: 'A real table with a caption. Sort buttons say the direction.',
    keys: { Enter: 'Open a row, sort a column' },
  },
  toast: {
    responsive: 'Always at the bottom on phones, above the home bar.',
    a11y: 'Status messages are polite, errors are alerts and stay until closed.',
  },
  progress: { responsive: 'Fills its container.', a11y: 'A progress bar with a name and a value in words.' },
  skeleton: { responsive: 'Fills its container.', a11y: 'Read once as "Loading".' },
  'empty-state': {
    responsive: 'Centered, with a short line length.',
    a11y: 'An error state is an alert. Technical text is folded away.',
  },
  'command-menu': {
    responsive: 'Fills the top of a phone screen, floats on larger ones.',
    a11y: 'Focus stays in the field, the active action is announced.',
    keys: { 'Ctrl K, Command K': 'Open', 'Up, Down': 'Move', Enter: 'Run', Escape: 'Close' },
  },
  navigation: {
    responsive: 'Use the sidebar on large screens and the bar at the bottom on phones.',
    a11y: 'The open page has `aria-current="page"`. Icons alone keep their names.',
  },
  pagination: {
    responsive: 'Shows "3 of 12" below 384 px.',
    a11y: 'A navigation region. Every number is read as "Page 3".',
  },
  switch: {
    responsive: 'The whole row can be pressed.',
    a11y: 'Built on Radix Switch. The label belongs to the control.',
    keys: { Space: 'Turn on or off' },
  },
  collapsible: {
    responsive: 'The line is 44 px high under a finger.',
    a11y: 'The button says if it is open. Closed content cannot be focused.',
    keys: { 'Enter, Space': 'Open or close' },
  },
  'error-boundary': {
    responsive: 'The message fills the place of the broken part.',
    a11y: 'The message is an alert with a button to try again.',
  },
  icon: {
    responsive: 'Scales with `size`. Lines get slightly thicker below 18 px.',
    a11y: 'Hidden from screen readers until it gets a `label`.',
  },
  'resizable-panels': {
    responsive: 'Below 768 px one panel is open and a switch goes to the others.',
    a11y: 'Each border is a separator that can be focused and moved.',
    keys: { 'Left, Right': 'Move the border' },
  },
  toolbar: {
    responsive: 'Measures its width and moves what does not fit into a menu, in the same order.',
    a11y: 'A toolbar with a name. Actions in the menu keep their names and states.',
  },
};
