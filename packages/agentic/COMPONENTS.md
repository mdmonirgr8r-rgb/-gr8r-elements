# Components

310 components, version 3.0.0. This file is made by `npm run generate`.

## Agent orchestration

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Growth Rings](/components/growth-rings) | The work of an agent as the rings of a tree, with a color for what should be remembered. | `GrowthRings` from `growth-rings` | Default, A quiet month |
| [Status Horizon](/components/status-horizon) | The state of an agent as a horizon: waves, handwriting, a flag that calls you, a sun. | `StatusHorizon` from `status-horizon` | Default, Writing, Needs a person, Done |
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
| [Agent Task Card](/components/agent-task) | One task with its state. Can hold smaller tasks. | `AgentTask` from `agent-execution-card` | Default, Done, Failed, Cancelled, Long title |
| [Agent Progress](/components/agent-progress) | One block for each step, so 3 steps and 30 steps look different. | `AgentProgress` from `agent-execution-card` | Default, Failed, Many steps |
| [Execution History](/components/execution-history) | Earlier runs. Each one opens to its steps. | `AgentExecutionHistory` from `agent-timeline` | Default, Empty |
| [Agent Network](/components/agent-network) | Agents and who talks to whom, around the one with most links. | `AgentNetwork` from `agent-workflow` | Default |
| [Agent Graph](/components/agent-graph) | Any relations, laid out from top to bottom, to read and explore. | `AgentGraph` from `agent-workflow` | Default, Sideways |
| [Agent Router](/components/agent-routing) | Which agent gets a request, and why. | `AgentRouting` from `agent-routing` | Default, Still choosing, Long request |
| [Agent Dependencies](/components/agent-dependencies) | What waits for what. Names the part that blocks. | `AgentDependencies` from `agent-routing` | Default, Blocked, Free to go on |
| [Agent Crew](/components/agent-collaboration) | One goal, several agents, and what each one does. | `AgentCollaboration` from `agent-routing` | Default, Long goal |
| [Mobile Agent Timeline](/components/mobile-agent-timeline) | The running step and a bar of all steps. Opens on a tap. | `MobileAgentTimeline` from `agent-timeline` | Default, Failed, Long title |
| [Compact Execution Card](/components/compact-execution-card) | A run in one row. | `CompactExecutionCard` from `agent-execution-card` | Default, Failed, Done, Long title |
| [Agent Board](/components/agent-board) | Work in columns. Cards move by drag, or from their menu. | `AgentBoard` from `agent-boards` | Default, One failed |
| [Agent Branches](/components/agent-branches) | Attempts that leave the main line, and the one that came back. | `AgentBranches` from `agent-maps` | Default, Not decided |
| [Agent Checkpoints](/components/agent-checkpoints) | Points a run can go back to, and what is set aside then. | `AgentCheckpoints` from `agent-records` | Default, Gone back |
| [Agent Consensus](/components/agent-consensus) | How several agents voted, and whether that is enough. | `AgentConsensus` from `agent-records` | Default, No agreement |
| [Agent Cursors](/components/agent-cursors) | Where agents work in a shared document. | `AgentCursors` from `agent-records` | Default, Still |
| [Agent Finder](/components/agent-finder) | Finds the right agent by what it can do. | `AgentFinder` from `agent-boards` | Default, No agents |
| [Agent Findings](/components/agent-findings) | What an agent found, worst first, to keep or dismiss. | `AgentFindings` from `agent-records` | Default |
| [Agent Flame Graph](/components/agent-flame-graph) | What called what, and how long each took. Press a part to zoom in. | `AgentFlameGraph` from `agent-time` | Default, One failed |
| [Agent Fleet](/components/agent-fleet) | Hundreds of agents at once, one square each. | `AgentFleet` from `agent-boards` | Default, Many, Few |
| [Agent Inbox](/components/agent-inbox) | Questions, results and problems that agents sent you. | `AgentInbox` from `agent-boards` | Default |
| [Agent Island](/components/agent-island) | A small bar over the page while an agent works. | `AgentIsland` from `agent-records` | Default, Open |
| [Agent Issue Stack](/components/agent-issue-stack) | Issues that build on each other. One that fails holds up those above it. | `AgentIssueStack` from `agent-records` | Default, All moving |
| [Agent Lanes](/components/agent-lanes) | Who worked when, one lane for each agent. | `AgentLanes` from `agent-time` | Default |
| [Agent Ledger](/components/agent-ledger) | What each step cost, with a running total and a budget. | `AgentLedger` from `agent-records` | Default, Over budget |
| [Agent Loop](/components/agent-loop) | An agent goes round until something is true. | `AgentLoop` from `agent-maps` | Default, First round |
| [Agent Mailroom](/components/agent-mailroom) | What agents write to each other, filtered by agent. | `AgentMailroom` from `agent-records` | Default, All read |
| [Agent Metro Map](/components/agent-metro-map) | Streams of work as metro lines that cross where one needs the other. | `AgentMetroMap` from `agent-maps` | Default, All done |
| [Agent Monitor](/components/agent-monitor) | Agents that run right now, and how busy each was. | `AgentMonitor` from `agent-boards` | Default, Quiet |
| [Agent Org Chart](/components/agent-org-chart) | A team of agents as a chart: follow a line, open one, fold a team. | `AgentOrgChart` from `agent-org-chart` | Default, Waits for you, One failed |
| [Agent Overlap Map](/components/agent-overlap-map) | What more than one agent touched, where changes can collide. | `AgentOverlapMap` from `agent-maps` | Default, Nothing shared |
| [Agent Plan](/components/agent-plan) | What an agent is going to do, to change before it starts. | `AgentPlan` from `agent-records` | Default, Running |
| [Agent Queue](/components/agent-queue) | What runs and what waits, in an order you can change. | `AgentQueue` from `agent-boards` | Default, One at a time |
| [Agent Recap](/components/agent-recap) | What happened in a run, for someone who was not there. | `AgentRecap` from `agent-records` | Default, Nothing open |
| [Agent Roadmap](/components/agent-roadmap) | What agents will work on over weeks. | `AgentRoadmap` from `agent-time` | Default |
| [Agent Sequence](/components/agent-sequence) | Messages between agents in order, one column for each. | `AgentSequence` from `agent-maps` | Default, One failed |
| [Agent State Machine](/components/agent-state-machine) | The states an agent can be in, and where it can go from here. | `AgentStateMachine` from `agent-maps` | Default, Asking, Done |
| [Agent Steering](/components/agent-steering) | Change the direction of an agent while it runs. | `AgentSteering` from `agent-records` | Default, Paused |
| [Agent Swimlane Card](/components/agent-swimlane-card) | A small table of who does what in which phase. | `AgentSwimlaneCard` from `agent-time` | Default |
| [Agent Task Queue](/components/agent-task-queue) | The queue of every agent, so an uneven load is seen at once. | `AgentTaskQueue` from `agent-boards` | Default, Uneven |
| [Agent Time Split](/components/agent-time-split) | What the time of a run was spent on. | `AgentTimeSplit` from `agent-time` | Default |
| [Agent Timing](/components/agent-timing) | How long each step took, with the longest marked. | `AgentTiming` from `agent-time` | Default, One failed |
| [Agent Trail](/components/agent-trail) | Where an agent went, in order, and what it kept. | `AgentTrail` from `agent-records` | Default |
| [Agent Tree](/components/agent-tree) | A run and the runs it started, with folding branches. | `AgentTree` from `agent-maps` | Default, One failed |
| [Agent Workbench](/components/agent-workbench) | The conversation on one side, the work on the other. | `AgentWorkbench` from `agent-boards` | Default, Done |

## Conversation

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Context Ribbon](/components/context-ribbon) | A message that shows what the model has to hold. Every file is a piece of the ribbon, as long as it is heavy. | `ContextRibbon` from `context-ribbon` | Default, Too much, No files |
| [Prompt Map](/components/prompt-map) | A picture and its sentence. Rest on words to see where they ended up, change one, and only that is drawn again. | `PromptMap` from `prompt-map` | Default |
| [Agent Response](/components/agent-response) | A complete answer: reasoning, work, text, sources and actions. | `AgentResponse` from `agent-response` | Default, Thinking, Writing, Failed, Stopped |
| [AI Chat Interface](/components/chat-interface) | A whole conversation. It follows new text until you scroll up, and it does not know who answers. | `ChatInterface` from `chat` | Default, Empty, Failed |
| [User Message](/components/user-message) | What a person wrote, with files. | `UserMessage` from `chat` | Default, With a file, Long text, One long word |
| [Agent Message](/components/agent-message) | What an agent wrote, while it thinks, writes, stops or fails. | `AgentMessage` from `chat` | Default, Thinking, Writing, Failed, Stopped, Long text |
| [Response Stream](/components/streaming-text) | Text that is drawn while it arrives, with lists, links and code blocks. | `StreamingText` from `streaming-text` | Default, Paused |
| [Thinking Loader](/components/thinking-indicator) | One line that says what the agent thinks about. | `ThinkingIndicator` from `thinking-indicator` | Default, Long text |
| [Reasoning Summary](/components/reasoning-summary) | How an answer came about, closed until someone asks. | `ReasoningSummary` from `thinking-indicator` | Default, Closed, Thinking |
| [Chat Composer](/components/prompt-input) | The field for a message: files, drop, paste, tools, send and stop. | `PromptInput` from `prompt-input` | Default, Plain, Running, Disabled |
| [Prompt Suggestions](/components/prompt-suggestions) | Things to ask, for people who do not know where to begin. | `PromptSuggestions` from `prompt-input` | Default, Stacked |
| [Attachment Preview](/components/attachment-preview) | A file with its size, progress or error. The ending of the name always stays visible. | `AttachmentPreview` from `prompt-input` | Default, Uploading, Failed, Picture |
| [Citation Card](/components/citation-card) | A source with the passage that was used. | `CitationCard` from `citation-card` | Default, Without passage |
| [Message Actions](/components/message-actions) | Copy, write again and feedback under an answer. | `MessageActions` from `message-actions` | Default, Copy only |
| [Regenerate](/components/regenerate) | Asks for the answer again. | `Regenerate` from `message-actions` | Default, Icon only, Running |
| [Copy Response](/components/copy-response) | Copies an answer and says that it did. | `CopyResponse` from `message-actions` | Default |
| [Feedback](/components/feedback) | Thumb up or down, and what was wrong. | `Feedback` from `message-actions` | Default, Helpful, Not helpful |
| [Agent Composer](/components/agent-composer) | Where a question begins: the text, the model, the voice and what the agent may read. | `AgentComposer` from `agent-composer` | Default, Listening, Working, Halftone, Resting |
| [Image Processing](/components/image-processing) | A picture while it is made, from dots to the finished image and its versions. | `ImageProcessing` from `image-processing` | Default, Finished, Failed, Glow, Neutral |
| [Thinking Orb](/components/thinking-orb) | A ball of dots with a movement for every kind of work. It leans toward the pointer. | `ThinkingOrb, DotOrb` from `dot-orb` | Default, Searching, Composing, Solving, In color, Failed |
| [AI Answer](/components/ai-answer) | An answer that arrives with its sources first, citations in the text and questions to ask next. | `AiAnswer` from `ai-answer` | Default, Done, Reading the sources |
| [Cited Answer](/components/cited-answer) | An answer to check sentence by sentence, beside the words in the source. | `CitedAnswer` from `ai-answer` | Default, All have a source |
| [Collaboration Stream](/components/collaboration-stream) | What several agents say and do in one place, in order. | `CollaborationStream` from `ai-answer` | Default, Finished |
| [Thinking State](/components/thinking-state) | What an agent does while you wait, with a live timer. | `ThinkingState` from `ai-answer` | Default, Finished |
| [Voice Session](/components/voice-session) | Talking with an agent, with the real level of the sound. | `VoiceSession` from `ai-answer` | Default, Not started, Thinking, Speaking, Microphone off |
| [Writing Assistant](/components/writing-assistant) | Changes a text in place. The old version stays until you accept. | `WritingAssistant` from `ai-answer` | Default, No connection |
| [Away Summary](/components/away-summary) | What happened while you were gone, with what needs you first. | `AwaySummary` from `ai-answer` | Default |
| [Prompt History](/components/prompt-history) | What you asked before, to search, pin and use again. | `PromptHistory` from `ai-answer` | Default, Empty |
| [Prompt Library](/components/prompt-library) | Prompts to start from, with fields for the open words. | `PromptLibrary` from `ai-answer` | Default |

## Human in the loop

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Cost Waterline](/components/cost-waterline) | Past runs as a coast. Pull the water to a limit and see which runs would have stopped. | `CostWaterline` from `cost-waterline` | Default, Too tight, Room to spare |
| [Signature Pad](/components/signature-pad) | Sign by hand or by name. A line that is erased turns to dust, melts or runs back. | `SignaturePad` from `signature-pad` | Default, Empty |
| [Approval Card](/components/approval-card) | An agent asks before it acts, with the exact facts that are approved. | `ApprovalCard` from `approval` | Default, Approved, Rejected, Cannot be undone, Long title |
| [Permission Request](/components/permission-request) | Access to something: once, always or not. Says what it does not include. | `PermissionRequest` from `approval` | Default, Ask every time |
| [Action Confirmation](/components/action-confirmation) | The last question before something happens. A dialog on large screens, a sheet on phones. | `ActionConfirmation` from `action-confirmation` | Default, Write to confirm |
| [Review Card](/components/review-card) | A person reads the result of an agent before it is used. | `ReviewCard` from `approval` | Default, Accepted, Sent back |
| [Approve and Reject](/components/approve-reject) | Two answers of equal size. Nothing is chosen in advance. | `ApproveReject` from `approval` | Default, Disabled |
| [Risk Indicator](/components/risk-indicator) | How bad it is when this goes wrong, in four steps and a word. | `RiskIndicator` from `approval` | Default, Low, High, Cannot be undone |
| [Execution Confirmation](/components/execution-confirmation) | A button that has to be held. With the keyboard, a second press confirms. | `ExecutionConfirmation` from `action-confirmation` | Default, Disabled |
| [Decision Card](/components/agent-decision) | What an agent decided, why, and what it turned down. | `AgentDecision` from `human-review` | Default, Only the choice, Long choice |
| [Human Review Timeline](/components/human-review-timeline) | Who asked, who answered, and when. | `HumanReviewTimeline` from `human-review` | Default, Still open |
| [Approval Gates](/components/approval-gates) | Several people have to agree, one after the other. | `ApprovalGates` from `human-gates` | Default, All passed |
| [Blocked on You](/components/blocked-on-you) | What cannot go on without you, the longest wait first. | `BlockedOnYou` from `human-gates` | Default, Nothing waits |
| [Confidence Gate](/components/confidence-gate) | From which confidence an agent may act alone, tried on past cases. | `ConfidenceGate` from `human-gates` | Default, Passes |
| [Decision Inbox](/components/decision-inbox) | Decisions one after the other, answered with one key. | `DecisionInbox` from `human-gates` | Default, All decided |
| [Handoff Request](/components/handoff-request) | An agent gives the work to a person, with all that person needs. | `HandoffRequest` from `human-gates` | Default |
| [Review Center](/components/review-center) | Everything that waits for a review, beside the thing itself. | `ReviewCenter` from `human-gates` | Default, Without checks |
| [Smart Recommendation](/components/smart-recommendation) | One suggestion with its reason and its effect in numbers. | `SmartRecommendation` from `human-gates` | Default |
| [Autonomy Dial](/components/autonomy-dial) | How much an agent may do without asking. | `AutonomyDial` from `human-gates` | Default, Only suggests, Full freedom |

## Reasoning and decisions

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Belief Trail](/components/belief-trail) | How sure an agent was after each thing it read. | `BeliefTrail` from `reasoning` | Default |
| [Case Model](/components/case-model) | What speaks for something, what against it, and what is open. | `CaseModel` from `reasoning` | Default, Nothing open |
| [Decision Loop](/components/decision-loop) | Try, look, decide, and again, with what each round learned. | `DecisionLoop` from `reasoning` | Default, Still going |
| [Decision Pipeline](/components/decision-pipeline) | Many options become one, stage by stage, with the rule of each. | `DecisionPipeline` from `reasoning` | Default |
| [Decision Table](/components/decision-table) | Options against criteria, with weights you can change. | `DecisionTable` from `reasoning` | Default, Quality does not matter |
| [Decision Tree](/components/decision-tree) | Questions and where each answer leads, with the way that was taken. | `DecisionTree` from `reasoning` | Default, Short way |
| [Judge Bracket](/components/judge-bracket) | Answers compete two by two until one is left. | `JudgeBracket` from `reasoning` | Default, Not decided |
| [Parallel Attempts](/components/parallel-attempts) | The same task, tried several times at once, to compare. | `ParallelAttempts` from `reasoning` | Default, One still runs |
| [Self-Review Loop](/components/self-review-loop) | An agent reviews its own work until it is good enough. | `SelfReviewLoop` from `reasoning` | Default, Not good enough |
| [Extraction Review](/components/extraction-review) | Values read out of a document, beside the words they came from. | `ExtractionReview` from `reasoning` | Default, All sure |
| [Deep Research Progress](/components/deep-research-progress) | Long research: which parts are done, and how much was read. | `DeepResearchProgress` from `reasoning` | Default, Finished |

## Memory and context

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Context Window](/components/context-indicator) | How full the context window is. | `ContextIndicator` from `prompt-input` | Default, Getting full, Almost full, Compact |
| [Context Compaction](/components/context-compaction) | A long conversation gets shorter: what stays and what becomes a summary. | `ContextCompaction` from `memory` | Default, Offer, Running |
| [Context Map](/components/context-map) | What fills the context, as areas that can be taken out. | `ContextMap` from `memory` | Default |
| [Context Relay](/components/context-relay) | What each agent hands to the next, and what gets lost. | `ContextRelay` from `memory` | Default, Nothing lost |
| [Feedback Memory](/components/feedback-memory) | What an agent learned from what you told it. | `FeedbackMemory` from `memory` | Default, Empty |
| [Memory Graph](/components/memory-graph) | What an agent remembers, and how it hangs together. | `MemoryGraph` from `memory` | Default, Only to read |
| [Memory Panel](/components/memory-panel) | What an agent remembers about you, to correct and forget. | `MemoryPanel` from `memory` | Default, Empty |
| [Source Map](/components/source-map) | Which part of a result rests on which source. | `SourceMap` from `memory` | Default, All covered |

## Models and inference

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Thought Tree](/components/thought-tree) | How hard a model should think, as a tree that grows with the effort. | `ThoughtTree` from `thought-tree` | Default, Light, Deepest |
| [Agent Model Indicator](/components/agent-model-indicator) | The model behind an agent and how full its context is. | `AgentModelIndicator` from `agent-status` | Default, Name only, Long name |
| [Model Comparison](/components/model-comparison) | Your own measurements, model by model. | `ModelComparison` from `agent-analytics` | Default |
| [Fallback Chain](/components/fallback-chain) | Which model was asked first, and who answered when it could not. | `FallbackChain` from `model-tools` | Default, Still asking |
| [Inference Trace](/components/inference-trace) | One request to a model: waiting, reading, thinking, writing. | `InferenceTrace` from `model-tools` | Default |
| [Latency Range](/components/latency-range) | Not the average but the spread: what is usual and what the slowest see. | `LatencyRange` from `model-tools` | Default |
| [Model Cascade](/components/model-cascade) | Small models first, larger ones for what is left. | `ModelCascade` from `model-tools` | Default, Without a comparison |
| [Model Fit](/components/model-fit) | Which model fits a task, by what matters to you. | `ModelFit` from `model-tools` | Default |
| [Model Picker](/components/model-picker) | Chooses a model by quality, speed and price. | `ModelPicker` from `model-tools` | Default |
| [Model Pull](/components/model-pull) | Brings a model to this machine, part by part. | `ModelPull` from `model-tools` | Default, Checking, Ready, Stopped |
| [Model Router](/components/model-router) | Which request goes to which model, and which rule decided. | `ModelRouter` from `model-tools` | Default, Everything else |
| [Model Usage](/components/model-usage) | What each model read, wrote and cost. | `ModelUsage` from `model-tools` | Default, One model |
| [Rerank List](/components/rerank-list) | Search results before and after they were put in a better order. | `RerankList` from `model-tools` | Default |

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
| [Computer Use](/components/computer-use) | An agent works on a computer. See its screen and take over at any time. | `ComputerUse` from `tool-access` | Default, Waits for you, Finished |
| [Integration Picker](/components/integration-picker) | Services an agent can work with, to search and connect. | `IntegrationPicker` from `tool-access` | Default, Does not connect |
| [Integration Settings](/components/integration-settings) | What one connected service may be used for. | `IntegrationSettings` from `tool-access` | Default, Sign-in ended |
| [Tool Access Map](/components/tool-access-map) | Which agent may use which tool: not allowed, asks first, allowed. | `ToolAccessMap` from `tool-access` | Default, Only to read |
| [Tool Call Lens](/components/tool-call-lens) | Many tool calls at once, with slow and failed ones standing out. | `ToolCallLens` from `tool-access` | Default, None failed |
| [Tool Calls Network](/components/tool-calls-network) | Which agents call which tools, and how often. | `ToolCallsNetwork` from `tool-access` | Default, All fine |

## Workflow and automation

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Run Score](/components/run-score) | A run written down like music. Every agent has its lines, and a needle plays it back. | `RunScore` from `run-score` | Default, At the start, When it failed |
| [Layer Stack](/components/layer-stack) | How a system works, taken apart into sheets. What gets through rises to the next one. | `LayerStack` from `layer-stack` | Default, Only the best, The page |
| [Surface Stage](/components/surface-stage) | Where an agent meets people. One conversation changes its form with the place. | `SurfaceStage` from `surface-stage` | Default, Messages, Terminal, Phone call |
| [Flow Builder](/components/agent-workflow) | A canvas for steps: pan, zoom, pinch, select, move and connect, also with the keyboard. A list on phones. | `AgentWorkflow` from `agent-workflow` | Default, Read only, As a list |
| [Workflow Node](/components/workflow-node) | One step, on a canvas or on its own. | `WorkflowNode` from `agent-workflow` | Default, Selected, Waiting, Failed, Long title |
| [Workflow Edge](/components/workflow-edge) | The line between two steps. It moves while work passes along. | `WorkflowEdge` from `agent-workflow` | Default, Open, Done, Failed, Cancelled, Selected |
| [Workflow Branch](/components/workflow-branch) | One question and several ways. The way that was taken is marked. | `WorkflowBranch` from `workflow-patterns` | Default, Other way, Not decided |
| [Conditional Flow](/components/conditional-flow) | The rules behind a decision, each with the value that was found. | `ConditionalFlow` from `workflow-patterns` | Default, Not true, Not checked yet |
| [Parallel Execution](/components/parallel-execution) | Several tasks at the same time, joined at the end. | `ParallelExecution` from `workflow-patterns` | Default, All done, One failed, First is enough |
| [Sequential Execution](/components/sequential-execution) | Tasks one after the other, side by side when there is room. | `SequentialExecution` from `workflow-patterns` | Default, Waiting, Failed |
| [Execution Playback](/components/execution-playback) | Plays a finished run again on its workflow. | `ExecutionPlayback` from `execution-playback` | Default |
| [Workflow Minimap](/components/workflow-minimap) | The whole workflow in small. Drag to move the view. | `WorkflowMinimap` from `agent-workflow` | Default |
| [Cache Flow](/components/cache-flow) | How many requests the cache answered, as dots on their way. Follow one source. | `CacheFlow` from `flow-maps` | Default, Nothing cached, Almost all |
| [Critical Path](/components/critical-path) | The chain of steps that decides how long a run takes. | `CriticalPath` from `run-time` | Default, Another path |
| [Delegate Board](/components/delegate-board) | Gives tasks to agents, with the best fit suggested. | `DelegateBoard` from `run-time` | Default, Nothing suggested |
| [Diff Timeline](/components/diff-timeline) | How much was added and removed at each step. | `DiffTimeline` from `run-time` | Default |
| [Fan-out Grid](/components/fan-out-grid) | One job for many things at once, with failed ones to run again. | `FanOutGrid` from `run-time` | Default, All done, Just started |
| [Handoff Relay](/components/handoff-relay) | One piece of work goes from agent to agent, like a baton. | `HandoffRelay` from `flow-maps` | Default, Finished |
| [Handoff Swimlanes](/components/handoff-swimlanes) | Who does which step, and where work crosses over. | `HandoffSwimlanes` from `flow-maps` | Default, Waits for you |
| [Petri Net](/components/petri-net) | Work that waits for several things at once. Run its steps to see how. | `PetriNet` from `flow-maps` | Default, Waits for a yes |
| [Plan vs Actual](/components/plan-vs-actual) | What was planned, what happened, and where the difference is. | `PlanVsActual` from `run-time` | Default, Early |
| [Rate Limit Planner](/components/rate-limit-planner) | Whether all jobs fit under the limit of a service. | `RateLimitPlanner` from `run-time` | Default, It fits |
| [Rewind Branches](/components/rewind-branches) | Every time you went back, a new branch began. None is lost. | `RewindBranches` from `flow-maps` | Default, First branch |
| [Root Cause Tree](/components/root-cause-tree) | From a problem down to its cause, with what was ruled out. | `RootCauseTree` from `flow-maps` | Default, Not found yet |
| [Run Controls](/components/run-controls) | Pause, go on, one step, stop. | `RunControls` from `run-time` | Default, Paused, Finished |
| [Run Transit](/components/run-transit) | A run as a journey with its stops and times. | `RunTransit` from `run-time` | Default, On time |
| [Run Window](/components/run-window) | The part of the day in which agents may work. | `RunWindow` from `run-time` | Default, Closed, Over night |
| [Running Now](/components/running-now) | All that runs at this moment, in a small list. | `RunningNow` from `run-time` | Default, Nothing runs |
| [Scheduled Runs](/components/scheduled-runs) | What starts by itself, when next, and how it went the last time. | `ScheduledRuns` from `run-time` | Default, All off |
| [Workflow Run Timeline](/components/workflow-run-timeline) | The last runs of one workflow, so an unusual one is seen at once. | `WorkflowRunTimeline` from `run-time` | Default, All usual |

## Analytics

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Score Comets](/components/score-comets) | Every test is a comet: the head is its score now, the tail shows where it came from. | `ScoreComets` from `score-comets` | Default, A good release, Latest |
| [Source Arc](/components/source-arc) | Each sentence of an answer reaches for its sources on an arc. | `SourceArc` from `source-arc` | Default, One sentence |
| [Spend Receipt](/components/spend-receipt) | What work cost, printed like a receipt that can be folded. | `SpendReceipt` from `spend-receipt` | Default |
| [Rhythm Map](/components/rhythm-map) | A week by the hour that builds itself out of dust: as a grid, a clock or hills. | `RhythmMap` from `rhythm-map` | Default, Clock, Hills |
| [Dot Flow](/components/dot-flow) | What flows from where to where. Streams of dots that are as wide as their amount. | `DotFlow` from `dot-flow` | Default, Follow the files, Follow the answers |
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
| [Breakdown Chart](/components/breakdown-chart) | What a sum is made of, with parts that open. | `BreakdownChart` from `analytics-more` | Default |
| [Change Summary](/components/change-summary) | What changed since a date, the largest change first. | `ChangeSummary` from `analytics-more` | Default |
| [Compact Breakdown](/components/compact-breakdown) | A sum and its parts in the height of two lines. | `CompactBreakdown` from `analytics-more` | Default |
| [Cost Waterfall](/components/cost-waterfall) | From one sum to the next: what added to it and what took away. | `CostWaterfall` from `analytics-more` | Default |
| [KPI Chart](/components/kpi-chart) | Several figures over one chart that follows your choice. | `KpiChart` from `analytics-more` | Default, Without a comparison |
| [Metering Chart](/components/metering-chart) | What was used day by day, and when it went over the plan. | `MeteringChart` from `analytics-more` | Default, Within the plan |
| [Token Budget](/components/token-budget) | How many tokens a run may use, and what that costs at most. | `TokenBudget` from `analytics-more` | Default, Nearly used up, Over |
| [Token Flow](/components/token-flow) | Where tokens come from and what they become. | `TokenFlow` from `analytics-more` | Default |
| [Token Forecast](/components/token-forecast) | Whether it lasts until the end of the month, with a range. | `TokenForecast` from `analytics-more` | Default, Used up early |
| [Trend Chart](/components/trend-chart) | One line with its direction and the days that stand out. | `TrendChart` from `analytics-more` | Default, Less is better |
| [Usage Meter](/components/usage-meter) | What a plan includes and how much of it is used. | `UsageMeter` from `analytics-more` | Default, Used up, Plenty left |

## Core UI

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Work Progress](/components/work-progress) | Progress that looks like the work: pages are marked, beads moved, strands braided. | `WorkProgress` from `work-progress` | Default, Adding up the tables, Joining the notes, Drawing the cover, Writing the draft, Sending the results |
| [Quiet Hours](/components/quiet-hours) | A time without agents. Pull both ends along the way of the sun. | `QuietHours` from `quiet-hours` | Default, A long evening |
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
| [Woven Ground](/components/woven-ground) | A ground of fine woven dots for the space behind a card. Every name gives another picture. | `Weave` from `weave` | Default, Waves, Swirl, Rain, Dunes |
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
| [Breadcrumb](/components/breadcrumb) | The way back up. Long paths fold their middle away. | `Breadcrumb` from `basics` | Default, Long path |
| [Checkbox](/components/checkbox) | One thing that can be chosen on its own, or partly. | `Checkbox` from `form-controls` | Default, Some chosen, Disabled |
| [Color Picker](/components/color-picker) | A color from a short list, by its hex value, or with the system picker. | `ColorPicker` from `form-controls` | Default, Any color |
| [Date Picker](/components/date-picker) | One day, by mouse, finger or keyboard. | `DatePicker, Calendar` from `date-picker` | Default, Nothing chosen |
| [Date Range Picker](/components/date-range-picker) | From one day to another, with the usual ranges in one press. | `DateRangePicker` from `date-picker` | Default |
| [Dropzone](/components/dropzone) | Files by drop or dialog, with progress and a reason when one is refused. | `Dropzone` from `form-controls` | Default, Sending, Failed, Disabled |
| [Filter Menu](/components/filter-menu) | Several filters behind one button. What is on stands beside it. | `FilterMenu` from `overlays` | Default, No filter |
| [Form Field](/components/form-field) | Label, hint and error around any input, wired up for screen readers. | `Field` from `input` | Default, Error |
| [Hover Card](/components/hover-card) | More about a link before it is opened. | `HoverCard` from `overlays` | Default |
| [Kbd](/components/kbd) | Keys as they stand on the keyboard. | `Kbd` from `basics` | Default, Small |
| [Notification Stack](/components/notification-stack) | Several notices in the room of one, that fan out when opened. | `NotificationStack` from `notices` | Default, One, Empty |
| [Number Input](/components/number-input) | A number with buttons and arrow keys for one step. | `NumberInput` from `form-controls` | Default, Disabled |
| [OTP Input](/components/otp-input) | A code from a message, that can be typed or pasted. | `OtpInput` from `form-controls` | Default, Wrong code, Four digits |
| [Profile Menu](/components/profile-menu) | Who is signed in, and what belongs to the account. | `ProfileMenu` from `overlays` | Default, Only the picture |
| [Progress Tracker](/components/progress-tracker) | Where something stands in a fixed order. | `ProgressTracker` from `stepper` | Default, All done, Failed |
| [Project Card](/components/project-card) | One project: what it is, who works on it, how far it is. | `ProjectCard` from `notices` | Default, Waiting, Done |
| [Rating](/components/rating) | How good something was, as stars that work like radio buttons. | `Rating` from `form-controls` | Default, Result, Not rated |
| [Reaction Bar](/components/reaction-bar) | Short answers to a message, with counts. | `ReactionBar` from `toggle-group` | Default, None chosen |
| [Scroll Area](/components/scroll-area) | A region that scrolls, with soft edges that show there is more. | `ScrollArea` from `basics` | Default, Sideways |
| [Segmented Control](/components/segmented-control) | A choice between a few settings. | `Segmented` from `tabs` | Default, Small |
| [Separator](/components/separator) | Divides two groups, with or without a word. | `Separator` from `basics` | Default, Only a line |
| [Setup Guide](/components/setup-guide) | The first steps in a new product, with the next one unfolded. | `SetupGuide` from `stepper` | Default, All done, Just started |
| [Spinner](/components/spinner) | Something short is loading. | `Spinner` from `basics` | Default, Without words |
| [Stepper Form](/components/stepper-form) | A long form in parts, with a check before each step. | `StepperForm` from `stepper` | Default |
| [Tag Input](/components/tag-input) | Several short words in one field. | `TagInput` from `form-controls` | Default, Full |
| [Time Picker](/components/time-picker) | A time of day, typed or from a list. | `TimePicker` from `date-picker` | Default |
| [Tips Panel](/components/tips-panel) | Short hints, one at a time. | `TipsPanel` from `notices` | Default |
| [Toggle Group](/components/toggle-group) | Several settings that can each be on or off. | `ToggleGroup` from `toggle-group` | Default, Only icons, Disabled |
| [Tree View](/components/tree-view) | Things inside things: folders, scopes, categories. | `TreeView` from `tree-view` | Default, Closed |
| [App Shell](/components/app-shell) | The frame of an app in four forms: flat, floating, inset and island. | `AppShell` from `app-shell` | Default, Floating, Inset, Island |
| [Settings Section](/components/settings-section) | One topic of a settings page, with its words beside its controls. | `SettingsSection, SettingRow` from `app-shell` | Default, Cannot be undone |

## Security and trust

| Component | What it is | Import | States |
| --- | --- | --- | --- |
| [Guardrail Funnel](/components/guardrail-funnel) | What each check let through, stopped or handed to a person. | `GuardrailFunnel` from `flow-maps` | Default, Quiet |
| [Taint Flow](/components/taint-flow) | Where text from outside can get to, and which check stops it. | `TaintFlow` from `flow-maps` | Default, Without a check |
| [Threat Model](/components/threat-model) | What could go wrong, how likely and how bad, and what is done. | `ThreatModel` from `flow-maps` | Default, Mostly open |
