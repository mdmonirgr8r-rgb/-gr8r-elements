import type { Category } from './index';
export const PRODUCT: Partial<Record<Category, string>> = {
  conversation: `
context-ribbon|Context Ribbon|signature|context-ribbon|ContextRibbon|A message that shows what the model has to hold. Every file is a piece of the ribbon, as long as it is heavy.|attachments,upload,tokens|i|memory|3.0.0
prompt-map|Prompt Map|signature|prompt-map|PromptMap|A picture and its sentence. Rest on words to see where they ended up, change one, and only that is drawn again.|image generation,inpainting|i|models|3.0.0
agent-response|Agent Response|execution|agent-response|AgentResponse|A complete answer: reasoning, work, text, sources and actions.||i|
chat-interface|AI Chat Interface|conversation|chat|ChatInterface|A whole conversation. It follows new text until you scroll up, and it does not know who answers.||i|
user-message|User Message|conversation|chat|UserMessage|What a person wrote, with files.||s|
agent-message|Agent Message|conversation|chat|AgentMessage|What an agent wrote, while it thinks, writes, stops or fails.||s|
streaming-text|Response Stream|conversation|streaming-text|StreamingText|Text that is drawn while it arrives, with lists, links and code blocks.|Streaming Text|a|
thinking-indicator|Thinking Loader|conversation|thinking-indicator|ThinkingIndicator|One line that says what the agent thinks about.|Thinking Indicator|a|
reasoning-summary|Reasoning Summary|conversation|thinking-indicator|ReasoningSummary|How an answer came about, closed until someone asks.||i|reasoning
prompt-input|Chat Composer|conversation|prompt-input|PromptInput|The field for a message: files, drop, paste, tools, send and stop.|Prompt Input|i|
prompt-suggestions|Prompt Suggestions|conversation|prompt-input|PromptSuggestions|Things to ask, for people who do not know where to begin.||i|
attachment-preview|Attachment Preview|conversation|prompt-input|AttachmentPreview|A file with its size, progress or error. The ending of the name always stays visible.||s|
citation-card|Citation Card|conversation|citation-card|CitationCard|A source with the passage that was used.||s|
message-actions|Message Actions|conversation|message-actions|MessageActions|Copy, write again and feedback under an answer.||i|
regenerate|Regenerate|conversation|message-actions|Regenerate|Asks for the answer again.||i|
copy-response|Copy Response|conversation|message-actions|CopyResponse|Copies an answer and says that it did.||i|
feedback|Feedback|conversation|message-actions|Feedback|Thumb up or down, and what was wrong.||i|
agent-composer|Agent Composer|dialogue-more|agent-composer|AgentComposer|Where a question begins: the text, the model, the voice and what the agent may read.|prompt box,chat input|a|agents|2.1.0
image-processing|Image Processing|dialogue-more|image-processing|ImageProcessing|A picture while it is made, from dots to the finished image and its versions.|image generation,progress|a|models|2.1.0
thinking-orb|Thinking Orb|dialogue-more|dot-orb|ThinkingOrb,DotOrb|A ball of dots with a movement for every kind of work. It leans toward the pointer.|loader,orb,status|a|agents|2.2.0
ai-answer|AI Answer|dialogue-more|ai-answer|AiAnswer|An answer that arrives with its sources first, citations in the text and questions to ask next.|search answer,streaming|a||2.0.0
cited-answer|Cited Answer|dialogue-more|ai-answer|CitedAnswer|An answer to check sentence by sentence, beside the words in the source.|grounding,evidence|i|memory|2.0.0
collaboration-stream|Collaboration Stream|dialogue-more|ai-answer|CollaborationStream|What several agents say and do in one place, in order.|multi-agent chat|a|agents|2.0.0
thinking-state|Thinking State|dialogue-more|ai-answer|ThinkingState|What an agent does while you wait, with a live timer.|reasoning,timer|a|reasoning|2.0.0
voice-session|Voice Session|dialogue-more|ai-answer|VoiceSession|Talking with an agent, with the real level of the sound.|speech,microphone|a||2.0.0
writing-assistant|Writing Assistant|dialogue-more|ai-answer|WritingAssistant|Changes a text in place. The old version stays until you accept.|rewrite,editor|i||2.0.0
away-summary|Away Summary|dialogue-more|ai-answer|AwaySummary|What happened while you were gone, with what needs you first.|catch up|i|agents|2.0.0
prompt-history|Prompt History|dialogue-more|ai-answer|PromptHistory|What you asked before, to search, pin and use again.|recent|i||2.0.0
prompt-library|Prompt Library|dialogue-more|ai-answer|PromptLibrary|Prompts to start from, with fields for the open words.|templates|i||2.0.0
`,
  approvals: `
cost-waterline|Cost Waterline|signature|cost-waterline|CostWaterline|Past runs as a coast. Pull the water to a limit and see which runs would have stopped.|budget,spending limit|i|analytics|3.0.0
signature-pad|Signature Pad|dialogue-more|signature-pad|SignaturePad|Sign by hand or by name. A line that is erased turns to dust, melts or runs back.|sign,consent|i|security|2.2.0
approval-card|Approval Card|review|approval|ApprovalCard|An agent asks before it acts, with the exact facts that are approved.||i|
permission-request|Permission Request|review|approval|PermissionRequest|Access to something: once, always or not. Says what it does not include.||i|security
action-confirmation|Action Confirmation|review|action-confirmation|ActionConfirmation|The last question before something happens. A dialog on large screens, a sheet on phones.||i|
review-card|Review Card|review|approval|ReviewCard|A person reads the result of an agent before it is used.||i|
approve-reject|Approve and Reject|review|approval|ApproveReject|Two answers of equal size. Nothing is chosen in advance.||i|
risk-indicator|Risk Indicator|review|approval|RiskIndicator|How bad it is when this goes wrong, in four steps and a word.||s|
execution-confirmation|Execution Confirmation|review|action-confirmation|ExecutionConfirmation|A button that has to be held. With the keyboard, a second press confirms.||i|
agent-decision|Decision Card|review|human-review|AgentDecision|What an agent decided, why, and what it turned down.|Agent Decision|s|
human-review-timeline|Human Review Timeline|review|human-review|HumanReviewTimeline|Who asked, who answered, and when.||s|
approval-gates|Approval Gates|dialogue-more|human-gates|ApprovalGates|Several people have to agree, one after the other.|sign-off,stages|i|workflow|2.0.0
blocked-on-you|Blocked on You|dialogue-more|human-gates|BlockedOnYou|What cannot go on without you, the longest wait first.|waiting|i||2.0.0
confidence-gate|Confidence Gate|dialogue-more|human-gates|ConfidenceGate|From which confidence an agent may act alone, tried on past cases.|threshold|i|security|2.0.0
decision-inbox|Decision Inbox|dialogue-more|human-gates|DecisionInbox|Decisions one after the other, answered with one key.|triage|i||2.0.0
handoff-request|Handoff Request|dialogue-more|human-gates|HandoffRequest|An agent gives the work to a person, with all that person needs.|escalation|i|agents|2.0.0
review-center|Review Center|dialogue-more|human-gates|ReviewCenter|Everything that waits for a review, beside the thing itself.|queue|i||2.0.0
smart-recommendation|Smart Recommendation|dialogue-more|human-gates|SmartRecommendation|One suggestion with its reason and its effect in numbers.|suggestion|i|analytics|2.0.0
autonomy-dial|Autonomy Dial|dialogue-more|human-gates|AutonomyDial|How much an agent may do without asking.|freedom,permissions|i|security|2.0.0
`,
  memory: `
context-indicator|Context Window|conversation|prompt-input|ContextIndicator|How full the context window is.|Context Indicator,token window|s|
context-compaction|Context Compaction|reasoning|memory|ContextCompaction|A long conversation gets shorter: what stays and what becomes a summary.|summarize|i||2.0.0
context-map|Context Map|reasoning|memory|ContextMap|What fills the context, as areas that can be taken out.|treemap,tokens|i||2.0.0
context-relay|Context Relay|reasoning|memory|ContextRelay|What each agent hands to the next, and what gets lost.|handoff|s|agents|2.0.0
feedback-memory|Feedback Memory|reasoning|memory|FeedbackMemory|What an agent learned from what you told it.|lessons|i||2.0.0
memory-graph|Memory Graph|reasoning|memory|MemoryGraph|What an agent remembers, and how it hangs together.|knowledge graph|i||2.0.0
memory-panel|Memory Panel|reasoning|memory|MemoryPanel|What an agent remembers about you, to correct and forget.|settings|i||2.0.0
source-map|Source Map|reasoning|memory|SourceMap|Which part of a result rests on which source.|provenance,lineage|i||2.0.0
`,
  models: `
thought-tree|Thought Tree|signature|thought-tree|ThoughtTree|How hard a model should think, as a tree that grows with the effort.|reasoning effort,slider|i|reasoning|3.0.0
agent-model-indicator|Agent Model Indicator|identity|agent-status|AgentModelIndicator|The model behind an agent and how full its context is.||s|agents
model-comparison|Model Comparison|charts|agent-analytics|ModelComparison|Your own measurements, model by model.||i|analytics
fallback-chain|Fallback Chain|reasoning|model-tools|FallbackChain|Which model was asked first, and who answered when it could not.|retry|s||2.0.0
inference-trace|Inference Trace|reasoning|model-tools|InferenceTrace|One request to a model: waiting, reading, thinking, writing.|time to first token|s|analytics|2.0.0
latency-range|Latency Range|reasoning|model-tools|LatencyRange|Not the average but the spread: what is usual and what the slowest see.|percentiles,p95|s|analytics|2.0.0
model-cascade|Model Cascade|reasoning|model-tools|ModelCascade|Small models first, larger ones for what is left.|savings|s||2.0.0
model-fit|Model Fit|reasoning|model-tools|ModelFit|Which model fits a task, by what matters to you.|compare|i||2.0.0
model-picker|Model Picker|reasoning|model-tools|ModelPicker|Chooses a model by quality, speed and price.|select|i||2.0.0
model-pull|Model Pull|reasoning|model-tools|ModelPull|Brings a model to this machine, part by part.|download|s||2.0.0
model-router|Model Router|reasoning|model-tools|ModelRouter|Which request goes to which model, and which rule decided.|rules|s||2.0.0
model-usage|Model Usage|reasoning|model-tools|ModelUsage|What each model read, wrote and cost.|tokens|i|analytics|2.0.0
rerank-list|Rerank List|reasoning|model-tools|RerankList|Search results before and after they were put in a better order.|retrieval,rag|i|memory|2.0.0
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
computer-use|Computer Use|workflow-more|tool-access|ComputerUse|An agent works on a computer. See its screen and take over at any time.|browser,cursor|i||2.0.0
integration-picker|Integration Picker|workflow-more|tool-access|IntegrationPicker|Services an agent can work with, to search and connect.|apps,connectors|i||2.0.0
integration-settings|Integration Settings|workflow-more|tool-access|IntegrationSettings|What one connected service may be used for.|scopes|i|security|2.0.0
tool-access-map|Tool Access Map|workflow-more|tool-access|ToolAccessMap|Which agent may use which tool: not allowed, asks first, allowed.|permissions,matrix|i|security|2.0.0
tool-call-lens|Tool Call Lens|workflow-more|tool-access|ToolCallLens|Many tool calls at once, with slow and failed ones standing out.|inspector|i|analytics|2.0.0
tool-calls-network|Tool Calls Network|workflow-more|tool-access|ToolCallsNetwork|Which agents call which tools, and how often.|graph|i||2.0.0
`,
  workflow: `
run-score|Run Score|signature|run-score|RunScore|A run written down like music. Every agent has its lines, and a needle plays it back.|run details,trace,replay|i|agents|3.0.0
layer-stack|Layer Stack|signature|layer-stack|LayerStack|How a system works, taken apart into sheets. What gets through rises to the next one.|pipeline,infrastructure|i||3.0.0
surface-stage|Surface Stage|signature|surface-stage|SurfaceStage|Where an agent meets people. One conversation changes its form with the place.|channel,deploy|i|conversation|3.0.0
agent-workflow|Flow Builder|orchestration|agent-workflow|AgentWorkflow|A canvas for steps: pan, zoom, pinch, select, move and connect, also with the keyboard. A list on phones.|Agent Workflow|i|agents
workflow-node|Workflow Node|orchestration|agent-workflow|WorkflowNode|One step, on a canvas or on its own.||s|
workflow-edge|Workflow Edge|orchestration|agent-workflow|WorkflowEdge|The line between two steps. It moves while work passes along.||a|
workflow-branch|Workflow Branch|orchestration|workflow-patterns|WorkflowBranch|One question and several ways. The way that was taken is marked.||s|
conditional-flow|Conditional Flow|orchestration|workflow-patterns|ConditionalFlow|The rules behind a decision, each with the value that was found.||s|
parallel-execution|Parallel Execution|orchestration|workflow-patterns|ParallelExecution|Several tasks at the same time, joined at the end.||s|
sequential-execution|Sequential Execution|orchestration|workflow-patterns|SequentialExecution|Tasks one after the other, side by side when there is room.||s|
execution-playback|Execution Playback|orchestration|execution-playback|ExecutionPlayback|Plays a finished run again on its workflow.||a|
workflow-minimap|Workflow Minimap|orchestration|agent-workflow|WorkflowMinimap|The whole workflow in small. Drag to move the view.||i|
cache-flow|Cache Flow|workflow-more|flow-maps|CacheFlow|How many requests the cache answered, as dots on their way. Follow one source.|sankey|a|analytics|2.0.0
critical-path|Critical Path|workflow-more|run-time|CriticalPath|The chain of steps that decides how long a run takes.|bottleneck|s|analytics|2.0.0
delegate-board|Delegate Board|workflow-more|run-time|DelegateBoard|Gives tasks to agents, with the best fit suggested.|assign|i|agents|2.0.0
diff-timeline|Diff Timeline|workflow-more|run-time|DiffTimeline|How much was added and removed at each step.|changes|i||2.0.0
fan-out-grid|Fan-out Grid|workflow-more|run-time|FanOutGrid|One job for many things at once, with failed ones to run again.|batch,parallel|i||2.0.0
handoff-relay|Handoff Relay|workflow-more|flow-maps|HandoffRelay|One piece of work goes from agent to agent, like a baton.|pass|a|agents|2.0.0
handoff-swimlanes|Handoff Swimlanes|workflow-more|flow-maps|HandoffSwimlanes|Who does which step, and where work crosses over.|lanes,process|s|agents|2.0.0
petri-net|Petri Net|workflow-more|flow-maps|PetriNet|Work that waits for several things at once. Run its steps to see how.|tokens,concurrency|i||2.0.0
plan-vs-actual|Plan vs Actual|workflow-more|run-time|PlanVsActual|What was planned, what happened, and where the difference is.|variance|s|analytics|2.0.0
rate-limit-planner|Rate Limit Planner|workflow-more|run-time|RateLimitPlanner|Whether all jobs fit under the limit of a service.|quota|i||2.0.0
rewind-branches|Rewind Branches|workflow-more|flow-maps|RewindBranches|Every time you went back, a new branch began. None is lost.|undo,history|i||2.0.0
root-cause-tree|Root Cause Tree|workflow-more|flow-maps|RootCauseTree|From a problem down to its cause, with what was ruled out.|debug,investigation|s|reasoning|2.0.0
run-controls|Run Controls|workflow-more|run-time|RunControls|Pause, go on, one step, stop.|play,toolbar|i||2.0.0
run-transit|Run Transit|workflow-more|run-time|RunTransit|A run as a journey with its stops and times.|progress|s||2.0.0
run-window|Run Window|workflow-more|run-time|RunWindow|The part of the day in which agents may work.|quiet hours|s||2.0.0
running-now|Running Now|workflow-more|run-time|RunningNow|All that runs at this moment, in a small list.|active|i|agents|2.0.0
scheduled-runs|Scheduled Runs|workflow-more|run-time|ScheduledRuns|What starts by itself, when next, and how it went the last time.|cron|i||2.0.0
workflow-run-timeline|Workflow Run Timeline|workflow-more|run-time|WorkflowRunTimeline|The last runs of one workflow, so an unusual one is seen at once.|history|i|analytics|2.0.0
`,
  analytics: `
score-comets|Score Comets|signature|score-comets|ScoreComets|Every test is a comet: the head is its score now, the tail shows where it came from.|evals,regression|i||3.0.0
source-arc|Source Arc|signature|source-arc|SourceArc|Each sentence of an answer reaches for its sources on an arc.|lineage,provenance|i|memory|3.0.0
spend-receipt|Spend Receipt|signature|spend-receipt|SpendReceipt|What work cost, printed like a receipt that can be folded.|cost,bill|i||3.0.0
rhythm-map|Rhythm Map|analytics-more|rhythm-map|RhythmMap|A week by the hour that builds itself out of dust: as a grid, a clock or hills.|heatmap,best time|a||2.2.0
dot-flow|Dot Flow|analytics-more|dot-flow|DotFlow|What flows from where to where. Streams of dots that are as wide as their amount.|sankey,stream|a|workflow|2.2.0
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
breakdown-chart|Breakdown Chart|analytics-more|analytics-more|BreakdownChart|What a sum is made of, with parts that open.|composition|i||2.0.0
change-summary|Change Summary|analytics-more|analytics-more|ChangeSummary|What changed since a date, the largest change first.|delta|s||2.0.0
compact-breakdown|Compact Breakdown|analytics-more|analytics-more|CompactBreakdown|A sum and its parts in the height of two lines.|stacked bar|s||2.0.0
cost-waterfall|Cost Waterfall|analytics-more|analytics-more|CostWaterfall|From one sum to the next: what added to it and what took away.|bridge|s||2.0.0
kpi-chart|KPI Chart|analytics-more|analytics-more|KpiChart|Several figures over one chart that follows your choice.|metrics|i||2.0.0
metering-chart|Metering Chart|analytics-more|analytics-more|MeteringChart|What was used day by day, and when it went over the plan.|billing|s||2.0.0
token-budget|Token Budget|analytics-more|analytics-more|TokenBudget|How many tokens a run may use, and what that costs at most.|limit|i|models|2.0.0
token-flow|Token Flow|analytics-more|analytics-more|TokenFlow|Where tokens come from and what they become.|sankey|s|models|2.0.0
token-forecast|Token Forecast|analytics-more|analytics-more|TokenForecast|Whether it lasts until the end of the month, with a range.|prediction|s|models|2.0.0
trend-chart|Trend Chart|analytics-more|analytics-more|TrendChart|One line with its direction and the days that stand out.|sparkline,anomaly|i||2.0.0
usage-meter|Usage Meter|analytics-more|analytics-more|UsageMeter|What a plan includes and how much of it is used.|quota,billing|s||2.0.0
`,
  reasoning: `
belief-trail|Belief Trail|reasoning|reasoning|BeliefTrail|How sure an agent was after each thing it read.|confidence,bayes|s||2.0.0
case-model|Case Model|reasoning|reasoning|CaseModel|What speaks for something, what against it, and what is open.|pros and cons|s||2.0.0
decision-loop|Decision Loop|reasoning|reasoning|DecisionLoop|Try, look, decide, and again, with what each round learned.|ooda,iteration|s||2.0.0
decision-pipeline|Decision Pipeline|reasoning|reasoning|DecisionPipeline|Many options become one, stage by stage, with the rule of each.|funnel|i||2.0.0
decision-table|Decision Table|reasoning|reasoning|DecisionTable|Options against criteria, with weights you can change.|matrix,scoring|i||2.0.0
decision-tree|Decision Tree|reasoning|reasoning|DecisionTree|Questions and where each answer leads, with the way that was taken.|branches|s||2.0.0
judge-bracket|Judge Bracket|reasoning|reasoning|JudgeBracket|Answers compete two by two until one is left.|tournament|i||2.0.0
parallel-attempts|Parallel Attempts|reasoning|reasoning|ParallelAttempts|The same task, tried several times at once, to compare.|best of n|i||2.0.0
self-review-loop|Self-Review Loop|reasoning|reasoning|SelfReviewLoop|An agent reviews its own work until it is good enough.|critique|i||2.0.0
extraction-review|Extraction Review|reasoning|reasoning|ExtractionReview|Values read out of a document, beside the words they came from.|ocr,form|i|approvals|2.0.0
deep-research-progress|Deep Research Progress|reasoning|reasoning|DeepResearchProgress|Long research: which parts are done, and how much was read.|research|s||2.0.0
`,
  security: `
guardrail-funnel|Guardrail Funnel|workflow-more|flow-maps|GuardrailFunnel|What each check let through, stopped or handed to a person.|safety,filter|i|workflow|2.0.0
taint-flow|Taint Flow|workflow-more|flow-maps|TaintFlow|Where text from outside can get to, and which check stops it.|prompt injection|s|workflow|2.0.0
threat-model|Threat Model|workflow-more|flow-maps|ThreatModel|What could go wrong, how likely and how bad, and what is done.|risk matrix|i||2.0.0
`,
};
