import type { Category } from './index';
export const PRODUCT: Partial<Record<Category, string>> = {
  conversation: `
agent-response|Agent Response|execution|agent-response|AgentResponse|A complete answer: reasoning, work, text, sources and actions.||i|
chat-interface|AI Chat Interface|conversation|chat|ChatInterface|A whole conversation. It follows new text until you scroll up, and it does not know who answers.||i|
user-message|User Message|conversation|chat|UserMessage|What a person wrote, with files.||s|
agent-message|Agent Message|conversation|chat|AgentMessage|What an agent wrote, while it thinks, writes, stops or fails.||s|
streaming-text|Response Stream|conversation|streaming-text|StreamingText|Text that is drawn while it arrives, with lists, links and code blocks.|Streaming Text|a|
thinking-indicator|Thinking Loader|conversation|thinking-indicator|ThinkingIndicator|One line that says what the agent thinks about.|Thinking Indicator|a|
reasoning-summary|Reasoning Summary|conversation|thinking-indicator|ReasoningSummary|How an answer came about, closed until someone asks.||i|reasoning
prompt-input|Prompt Input|conversation|prompt-input|PromptInput|The field for a message: files, drop, paste, tools, send and stop.||i|
prompt-suggestions|Prompt Suggestions|conversation|prompt-input|PromptSuggestions|Things to ask, for people who do not know where to begin.||i|
attachment-preview|Attachment Preview|conversation|prompt-input|AttachmentPreview|A file with its size, progress or error. The ending of the name always stays visible.||s|
citation-card|Citation Card|conversation|citation-card|CitationCard|A source with the passage that was used.||s|
message-actions|Message Actions|conversation|message-actions|MessageActions|Copy, write again and feedback under an answer.||i|
regenerate|Regenerate|conversation|message-actions|Regenerate|Asks for the answer again.||i|
copy-response|Copy Response|conversation|message-actions|CopyResponse|Copies an answer and says that it did.||i|
feedback|Feedback|conversation|message-actions|Feedback|Thumb up or down, and what was wrong.||i|
`,
  approvals: `
approval-card|Approval Card|review|approval|ApprovalCard|An agent asks before it acts, with the exact facts that are approved.||i|
permission-request|Permission Request|review|approval|PermissionRequest|Access to something: once, always or not. Says what it does not include.||i|security
action-confirmation|Action Confirmation|review|action-confirmation|ActionConfirmation|The last question before something happens. A dialog on large screens, a sheet on phones.||i|
review-card|Review Card|review|approval|ReviewCard|A person reads the result of an agent before it is used.||i|
approve-reject|Approve and Reject|review|approval|ApproveReject|Two answers of equal size. Nothing is chosen in advance.||i|
risk-indicator|Risk Indicator|review|approval|RiskIndicator|How bad it is when this goes wrong, in four steps and a word.||s|
execution-confirmation|Execution Confirmation|review|action-confirmation|ExecutionConfirmation|A button that has to be held. With the keyboard, a second press confirms.||i|
agent-decision|Decision Card|review|human-review|AgentDecision|What an agent decided, why, and what it turned down.|Agent Decision|s|
human-review-timeline|Human Review Timeline|review|human-review|HumanReviewTimeline|Who asked, who answered, and when.||s|
`,
  memory: `
context-indicator|Context Indicator|conversation|prompt-input|ContextIndicator|How full the context window is.||s|
`,
  models: `
agent-model-indicator|Agent Model Indicator|identity|agent-status|AgentModelIndicator|The model behind an agent and how full its context is.||s|agents
model-comparison|Model Comparison|charts|agent-analytics|ModelComparison|Your own measurements, model by model.||i|analytics
`,
  tools: `
tool-call-card|Tool Call Card|tools|tool-call|ToolCallCard|Any tool call: name, state, what went in and what came out.||i|
tool-execution|Tool Execution|tools|tool-call|ToolExecution|A running call on one line, with a way to stop it.||i|
tool-input|Tool Input|tools|tool-call|ToolInput|What went into a tool.||i|
tool-output|Tool Output|tools|tool-call|ToolOutput|What came back, as data or as plain text.||i|
function-call|Function Call|tools|tool-call|FunctionCall|A call written like code: name and arguments.||i|
api-call|API Call|tools|tool-call|ApiCall|A call to a web API with method and address.||i|
mcp-tool-card|MCP Tool Card|tools|tool-call|McpToolCard|A call to an MCP server, with room for allow and deny.||i|
tool-error|Tool Error|tools|tool-call|ToolError|What failed, the code, and a way to run it again.||i|
tool-result|Tool Result|tools|tool-call|ToolResult|The meaning of a result first, its data on request.||s|
tool-execution-timeline|Tool Activity|tools|tool-call|ToolExecutionTimeline|All calls of a run in order. Each one opens to its data.|Tool Execution Timeline|i|analytics
json-input-viewer|JSON Input Viewer|tools|tool-call|JsonInputViewer|Arguments as a tree or as text.||i|
json-output-viewer|JSON Output Viewer|tools|tool-call|JsonOutputViewer|A result as a tree or as text. Large lists arrive in parts.||i|
json-viewer|JSON Viewer|developer|json-viewer|JsonViewer|Data as a tree or as text, with search.||i|
json-tree|JSON Tree|developer|json-viewer|JsonTree|Data that opens level by level.||i|
terminal|Terminal|developer|terminal|Terminal|Commands and what they printed. It never runs anything.||i|
log-viewer|Log Viewer|developer|log-viewer|LogViewer|Logs with levels and search. Only the lines in view are drawn.||i|
event-inspector|Event Inspector|developer|event-inspector|EventInspector|Events beside their content.||i|
api-request-viewer|API Request Viewer|developer|api-viewer|ApiRequestViewer|A request, also as a curl command. Secret headers stay hidden.||i|
api-response-viewer|API Response Viewer|developer|api-viewer|ApiResponseViewer|Status, time, headers and body of a response.||i|
sdk-examples|SDK Examples|developer|code-block|SdkExamples|The same call in several languages.||i|
`,
  workflow: `
agent-workflow|Flow Builder|orchestration|agent-workflow|AgentWorkflow|A canvas for steps: pan, zoom, pinch, select, move and connect, also with the keyboard. A list on phones.|Agent Workflow|i|agents
workflow-node|Workflow Node|orchestration|agent-workflow|WorkflowNode|One step, on a canvas or on its own.||s|
workflow-edge|Workflow Edge|orchestration|agent-workflow|WorkflowEdge|The line between two steps. It moves while work passes along.||a|
workflow-branch|Workflow Branch|orchestration|workflow-patterns|WorkflowBranch|One question and several ways. The way that was taken is marked.||s|
conditional-flow|Conditional Flow|orchestration|workflow-patterns|ConditionalFlow|The rules behind a decision, each with the value that was found.||s|
parallel-execution|Parallel Execution|orchestration|workflow-patterns|ParallelExecution|Several tasks at the same time, joined at the end.||s|
sequential-execution|Sequential Execution|orchestration|workflow-patterns|SequentialExecution|Tasks one after the other, side by side when there is room.||s|
execution-playback|Execution Playback|orchestration|execution-playback|ExecutionPlayback|Plays a finished run again on its workflow.||a|
workflow-minimap|Workflow Minimap|orchestration|agent-workflow|WorkflowMinimap|The whole workflow in small. Drag to move the view.||i|
`,
  analytics: `
metric-card|Metric Card|charts|metric|MetricCard,NumberRoll|A number, how it changed, and its course.||a|
kpi-card|KPI Card|charts|metric|KpiCard|A number and the goal it should reach.||i|
line-chart|Line Chart|charts|chart|LineChart|Change over time, with a limit line when you need one.||i|
area-chart|Area Chart|charts|chart|AreaChart|Parts of a whole over time.||i|
bar-chart|Bar Chart|charts|chart|BarChart|Amounts beside or on top of each other.||i|
donut-chart|Donut Chart|charts|pie-chart|DonutChart|Shares with the total in the middle.||i|
pie-chart|Pie Chart|charts|pie-chart|PieChart|Shares of a whole. More than six parts are folded into one.||i|
activity-heatmap|Activity Heatmap|charts|heatmap|ActivityHeatmap|When agents work most, by day and hour.||i|
agent-performance|Agent Performance|charts|agent-analytics|AgentPerformance|Agents beside each other, by one measure at a time.||i|
token-usage|Token Usage|charts|agent-analytics|TokenUsage|Input, output and cache over time.||i|
cost-tracking|Cost Tracking|charts|agent-analytics|CostTracking|What was spent so far, against the budget.||i|
latency-monitoring|Latency Monitoring|charts|agent-analytics|LatencyMonitoring|The usual response time and the slowest five percent.||i|
execution-analytics|Execution Analytics|charts|agent-analytics|ExecutionAnalytics|Runs over time and how they ended.||i|
error-distribution|Error Distribution|charts|agent-analytics|ErrorDistribution|Which errors happen most.||i|
execution-trace|Trace Waterfall|developer|execution-trace|ExecutionTrace|Where the time of a run went.|Execution Trace|i|workflow
`,
};
