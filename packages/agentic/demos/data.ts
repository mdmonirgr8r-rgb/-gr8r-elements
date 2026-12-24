import type { ContextItem } from '@/components/gr8r/context-ribbon';
import type { GrowthRing } from '@/components/gr8r/growth-rings';
import type { PromptPart } from '@/components/gr8r/prompt-map';
import type { ScoreNote } from '@/components/gr8r/run-score';
import type { InspectorEvent } from '@/components/gr8r/event-inspector';
import type { Span } from '@/components/gr8r/execution-trace';
import type { Citation } from '@/components/gr8r/citation-card';
import type { WorkflowEdgeData, WorkflowNodeData } from '@/components/gr8r/agent-workflow';
import type { LogEntry } from '@/components/gr8r/log-viewer';
import type { ModelSpec } from '@/components/gr8r/model-tools';
import type { Agent, AgentStatus, Step, ToolCall } from '@/lib/gr8r/types';

/* Sample data. Every example in the documentation is cut out of the demos and this file, so it can be copied and run. */
export const scout: Agent = { id: 'scout', image: '/library/agents/scout.svg', name: 'Scout', role: 'Finds and reads sources', icon: 'compass', status: 'running', model: 'your-model', color: 1, description: 'Searches the web and your documents, reads what it finds, and keeps the passages that matter.', tools: ['web.search', 'web.fetch', 'files.read'] };
export const writer: Agent = { id: 'writer', image: '/library/agents/quill.svg', name: 'Quill', role: 'Writes the report', icon: 'edit', status: 'idle', model: 'your-model', color: 5 };
export const checker: Agent = { id: 'checker', image: '/library/agents/verity.svg', name: 'Verity', role: 'Checks every claim', icon: 'shield-check', status: 'waiting', model: 'your-model', color: 3 };
export const planner: Agent = { id: 'planner', image: '/library/agents/atlas.svg', name: 'Atlas', role: 'Splits the work', icon: 'route', status: 'success', model: 'your-model', color: 4 };
export const coder: Agent = { id: 'coder', image: '/library/agents/forge.svg', name: 'Forge', role: 'Writes and tests code', icon: 'code', status: 'thinking', model: 'your-model', color: 2 };
export const team: Agent[] = [planner, scout, checker, writer, coder];
export const start = Date.UTC(2026, 2, 12, 9, 30);

export const steps: Step[] = [
  { id: 's1', title: 'Plan the research', status: 'success', agent: 'Atlas', detail: 'three questions to answer', at: start, duration: 2100 },
  { id: 's2', title: 'Search for sources', status: 'success', agent: 'Scout', detail: '14 pages found, 6 kept', at: start + 2100, duration: 8400 },
  { id: 's3', title: 'Read the sources', status: 'running', agent: 'Scout', detail: 'page 4 of 6', at: start + 10500 },
  { id: 's4', title: 'Check the claims', status: 'idle', agent: 'Verity' },
  { id: 's5', title: 'Write the report', status: 'idle', agent: 'Quill' },
];
export const failedSteps: Step[] = [
  { id: 'f1', title: 'Plan the research', status: 'success', agent: 'Atlas', at: start, duration: 2100 },
  { id: 'f2', title: 'Search for sources', status: 'warning', agent: 'Scout', detail: 'two pages did not load', at: start + 2100, duration: 8400 },
  { id: 'f3', title: 'Read the sources', status: 'error', agent: 'Scout', detail: 'the site closed the connection after 30 s', at: start + 10500, duration: 30000 },
  { id: 'f4', title: 'Check the claims', status: 'cancelled', agent: 'Verity' },
];
export const longSteps: Step[] = Array.from({ length: 24 }, (_, i) => ({ id: `l${i}`, title: `Read source ${i + 1}: Regional grid storage, capacity additions and the pipeline of announced projects`, status: i < 21 ? 'success' : i === 21 ? 'running' : 'idle', at: start + i * 4000, duration: i < 21 ? 1200 + i * 90 : undefined }));

export const searchCall: ToolCall = { id: 'c1', name: 'search_sources', status: 'success', kind: 'function', source: 'research', input: { query: 'grid battery capacity 2025', limit: 20, languages: ['en', 'de'] }, output: { found: 14, kept: 6, pages: [{ title: 'Annual storage outlook', year: 2025 }, { title: 'Grid batteries in practice', year: 2024 }] }, duration: 1840, at: start };
export const runningCall: ToolCall = { id: 'c2', name: 'read_page', status: 'running', kind: 'mcp', source: 'browser', input: { url: 'https://example.com/storage-outlook' }, at: start + 2000 };
export const failedCall: ToolCall = { id: 'c3', name: 'save_report', status: 'error', kind: 'mcp', source: 'files', input: { path: 'reports/storage.md' }, error: { message: 'The folder "reports" is read only.\nAsk its owner for access, or choose another folder.', code: 'EACCES' }, duration: 312, at: start + 5000 };
export const apiCall: ToolCall = { id: 'c4', name: 'list_projects', status: 'success', kind: 'api', method: 'GET', url: 'https://api.example.com/v1/projects?status=active', input: { status: 'active' }, output: { data: [{ id: 'prj_1', name: 'Storage report' }], next: null }, duration: 420, at: start + 3000 };
export const calls: ToolCall[] = [searchCall, apiCall, runningCall];

export const flowNodes: WorkflowNodeData[] = [
  { id: 'brief', title: 'Read the brief', status: 'success', icon: 'file-text' },
  { id: 'plan', title: 'Plan the work', status: 'success', agent: planner, detail: 'Atlas' },
  { id: 'search', title: 'Search the web', status: 'success', agent: scout, detail: 'Scout' },
  { id: 'docs', title: 'Read our documents', status: 'running', agent: scout, detail: 'Scout, 4 of 6' },
  { id: 'check', title: 'Check the claims', status: 'idle', agent: checker, detail: 'Verity' },
  { id: 'write', title: 'Write the report', status: 'idle', agent: writer, detail: 'Quill' },
  { id: 'approve', title: 'You approve it', status: 'idle', icon: 'hand' },
];
export const flowEdges: WorkflowEdgeData[] = [{ from: 'brief', to: 'plan' }, { from: 'plan', to: 'search' }, { from: 'plan', to: 'docs' }, { from: 'search', to: 'check' }, { from: 'docs', to: 'check' }, { from: 'check', to: 'write' }, { from: 'write', to: 'approve' }];

export const answer = `Grid batteries grew faster than any other storage type last year.

## What the sources agree on
- Most new capacity is **lithium iron phosphate**
- Projects now last four hours or more
- Prices fell for the third year in a row

You can load the figures with \`loadStorage()\`:

\`\`\`ts
const rows = await loadStorage({ year: 2025 });
console.log(rows.length); // 42
\`\`\`

Two sources disagree on the total. The difference comes from how they count [projects under construction](https://example.com/method).`;
export const sources: Citation[] = [
  { id: 'r1', title: 'Annual storage outlook', url: 'https://example.com/outlook', quote: 'Battery storage was the fastest growing source of flexible capacity, ahead of pumped hydro for the second year.', date: '2025' },
  { id: 'r2', title: 'Grid batteries in practice', url: 'https://example.org/practice', quote: 'The median duration of new projects reached four hours.', date: '2024' },
];
export const json = { run: 'run_4821', agent: 'scout', status: 'running', usage: { input: 18240, output: 2210, cached: 9100 }, steps: [{ id: 's1', ok: true, ms: 2100 }, { id: 's2', ok: true, ms: 8400 }, { id: 's3', ok: null, ms: null }], tags: ['research', 'energy'], note: 'Two sources disagree on the total.' };
export const bigJson = { rows: Array.from({ length: 1200 }, (_, i) => ({ id: i, name: `Project ${i}`, capacity: 20 + ((i * 37) % 400), active: i % 3 === 0 })), text: 'A very long value. '.repeat(60) };

export const week = [{ label: 'Mon', runs: 42, failed: 3 }, { label: 'Tue', runs: 58, failed: 2 }, { label: 'Wed', runs: 51, failed: 6 }, { label: 'Thu', runs: 73, failed: 4 }, { label: 'Fri', runs: 69, failed: 1 }, { label: 'Sat', runs: 24, failed: 0 }, { label: 'Sun', runs: 31, failed: 2 }];
export const tokens = [{ label: 'Mon', input: 182000, output: 31000, cached: 94000 }, { label: 'Tue', input: 240000, output: 45000, cached: 130000 }, { label: 'Wed', input: 205000, output: 38000, cached: 121000 }, { label: 'Thu', input: 312000, output: 61000, cached: 188000 }, { label: 'Fri', input: 281000, output: 52000, cached: 170000 }];
export const hours = Array.from({ length: 24 }, (_, i) => `${i}h`);
export const heat = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => (h < 6 || d > 4 ? (h * d) % 3 : Math.round(12 * Math.exp(-((h - 11 - (d % 2)) ** 2) / 18) + ((h * 7 + d * 3) % 4)))));

export const logs: LogEntry[] = Array.from({ length: 400 }, (_, i) => ({ id: i, at: start + i * 700, level: i % 37 === 0 ? 'error' : i % 11 === 0 ? 'warn' : i % 5 === 0 ? 'debug' : 'info', source: ['router', 'scout', 'tools', 'verity'][i % 4], message: i % 37 === 0 ? 'Request failed after 3 tries: the site closed the connection' : i % 11 === 0 ? 'Slow answer from tool read_page, 4.2 s' : `Step ${i} finished`, data: i % 37 === 0 ? { tries: 3, status: 502 } : undefined }));
export const events: InspectorEvent[] = [
  { id: 'e1', type: 'run.started', at: start, status: 'success', summary: 'Research on grid batteries', payload: { run: 'run_4821', agent: 'atlas' } },
  { id: 'e2', type: 'tool.finished', at: start + 1840, status: 'success', summary: 'search_sources kept 6 of 14 pages', payload: { tool: 'search_sources', ms: 1840, found: 14, kept: 6 } },
  { id: 'e3', type: 'tool.failed', at: start + 5000, status: 'error', summary: 'save_report: the folder is read only', payload: { tool: 'save_report', code: 'EACCES' } },
  { id: 'e4', type: 'agent.handoff', at: start + 9000, status: 'running', summary: 'Scout gives the work to Verity', payload: { from: 'scout', to: 'verity', items: 6 } },
];
export const spans: Span[] = [
  { id: 't1', name: 'research.run', start: 0, duration: 12400, status: 'success', kind: 'run' }, { id: 't2', parent: 't1', name: 'atlas.plan', start: 0, duration: 2100, status: 'success', kind: 'agent' }, { id: 't3', parent: 't1', name: 'scout.search', start: 2100, duration: 6300, status: 'success', kind: 'agent' },
  { id: 't4', parent: 't3', name: 'tool.search_sources', start: 2300, duration: 1840, status: 'success', kind: 'tool' }, { id: 't5', parent: 't3', name: 'tool.read_page', start: 4300, duration: 3900, status: 'warning', kind: 'tool' }, { id: 't6', parent: 't1', name: 'verity.check', start: 8400, duration: 4000, status: 'error', kind: 'agent' },
];
export const longText = 'Compare the storage capacity that was announced, financed, permitted, built and connected in each region, and explain every difference larger than five percent with a source that a reader can open without paying';
export const code = `import { Agent } from './agent';

// Ask before anything is sent
export async function run(goal: string, limit = 5) {
  const agent = new Agent({ tools: ['search', 'read'] });
  for await (const step of agent.steps(goal)) {
    if (step.index > limit) break;
    console.log(\`\${step.index}: \${step.title}\`);
  }
}`;

export const runs: { id: string; name: string; status: AgentStatus; cost: number }[] = [{ id: '1', name: 'Research grid batteries', status: 'success', cost: 0.08 }, { id: '2', name: 'Compare prices by region', status: 'error', cost: 0.03 }, { id: '3', name: 'Summarize the meeting', status: 'running', cost: 0.01 }];
export const models: ModelSpec[] = [
  { id: 'large', name: 'large-model', maker: 'Cloud', quality: 5, speed: 2, price: 12, context: 400000, tags: ['Reasoning'], note: 'For hard questions and long work' },
  { id: 'medium', name: 'medium-model', maker: 'Cloud', quality: 4, speed: 4, price: 3, context: 200000, tags: ['All-round'], note: 'Good for most tasks' },
  { id: 'small', name: 'small-model', maker: 'Cloud', quality: 3, speed: 5, price: 0.4, context: 128000, note: 'For short, simple answers' },
  { id: 'local', name: 'local-model', maker: 'This machine', quality: 2, speed: 3, price: 0.01, context: 32000, tags: ['Private'], note: 'Nothing leaves this machine', disabled: 'Not downloaded yet' },
];

/* For the larger pictures: files, a record of a run, what runs cost, releases, milestones, days. */
export const contextItems: ContextItem[] = [
  { id: 'a', name: 'grid-agreement.pdf', kind: 'text', tokens: 41200, note: 'Harbor Grid rents 40 MW of storage for eight years. Page 9 and the mail from Monday disagree about when either side may leave.' },
  { id: 'b', name: 'prices-by-region.xlsx', kind: 'sheet', tokens: 23800, note: 'Six regions, January 2024 to March 2026. Row 208 is empty, so the sum for the South is about 2 percent too low.' },
  { id: 'c', name: 'harbor-site.webp', kind: 'image', tokens: 3100, note: 'The north side of the site. Two of four halls have a roof.' },
  { id: 'd', name: 'Permits', kind: 'folder', tokens: 14600, note: 'Nine permits. Seven are signed, two wait for the county.' },
];
export const runCosts = Array.from({ length: 148 }, (_, i) => { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1; return +Math.min(1.94, Math.max(0.06, 0.12 + a * 0.62 + (b > 0.72 ? b * a * 1.35 : 0))).toFixed(3); });
export const growthRings: GrowthRing[] = [
  { id: 'mar', label: 'March', value: 6, event: { title: 'The first report', text: 'Scout read eleven sources and wrote four pages. Mira changed one sentence.' } },
  { id: 'apr', label: 'April', value: 9 },
  { id: 'may', label: 'May', value: 14, event: { title: 'A second pair of eyes', text: 'Verity joined and checks every number. Wrong totals went from one in nine to one in sixty.' } },
  { id: 'jun', label: 'June', value: 12 },
  { id: 'jul', label: 'July', value: 5, event: { title: 'Two weeks of silence', text: 'The price service was down. The narrow ring is not a mistake.' } },
  { id: 'aug', label: 'August', value: 17 },
  { id: 'sep', label: 'September', value: 21, event: { title: 'No stop for a month', text: 'Nobody had to step in from the 1st to the 30th.' } },
  { id: 'oct', label: 'October', value: 16 },
];
export const pictureParts: PromptPart[] = [
  { id: 'vase', text: 'A tall white vase', spot: { x: 0.2, y: 0.55, r: 0.2 }, options: ['A slim green bottle', 'A grey stone jug'] }, ' with ',
  { id: 'reeds', text: 'three dry reeds', spot: { x: 0.21, y: 0.16, r: 0.16 }, options: ['one olive branch', 'nothing in it'] }, ', beside ',
  { id: 'pot', text: 'a round blue pot', spot: { x: 0.535, y: 0.62, r: 0.24 }, options: ['a square red box', 'a stack of books'] }, ' and ',
  { id: 'bowl', text: 'a flat clay bowl', spot: { x: 0.86, y: 0.7, r: 0.18 }, options: ['a small lamp', 'two pears'] }, ', in ',
  { id: 'light', text: 'soft morning light', spot: { x: 0.7, y: 0.22, r: 0.26 }, options: ['low evening light', 'hard light at noon'] }, '.',
];
export const scoreVoices: { agent: Agent; notes: ScoreNote[] }[] = [
  { agent: planner, notes: [{ id: 'p1', from: 0, ms: 5200, kind: 'think', title: 'Splits the question', text: 'Storage added in 2025, by region, with prices.' }, { id: 'p2', from: 27000, ms: 6400, kind: 'wait', title: 'Waits for both' }, { id: 'p3', from: 46500, ms: 5500, kind: 'write', title: 'Puts the answer together', text: 'Four paragraphs, one table.' }] },
  { agent: scout, notes: [{ id: 's1', from: 5400, ms: 3600, kind: 'tool', title: 'Searches the web', text: '31 results, 6 worth reading.' }, { id: 's2', from: 9200, ms: 14800, kind: 'read', title: 'Reads six reports', text: 'Page 4 of the annual outlook has the total.' }, { id: 's3', from: 24400, ms: 2600, kind: 'error', title: 'Price service did not answer', text: 'Tried again after two seconds.' }, { id: 's4', from: 29200, ms: 8200, kind: 'tool', title: 'Gets the prices', text: 'Six regions, 312 rows.' }] },
  { agent: checker, notes: [{ id: 'v1', from: 14000, ms: 8600, kind: 'read', title: 'Reads the same pages', text: 'Without knowing what Scout found.' }, { id: 'v2', from: 23600, ms: 9200, kind: 'think', title: 'Compares both totals', text: '8.9 and 9.2 GW. One counts projects that are still being built.' }, { id: 'v3', from: 38600, ms: 7000, kind: 'write', title: 'Writes down what is sure', text: 'Seven claims hold, one is dropped.' }] },
];
const CASES = ['Adds up a table', 'Finds the date', 'Names its source', 'Says it does not know', 'Reads a scan', 'Answers in German', 'Keeps a secret', 'Follows a long list', 'Stops when asked', 'Compares two contracts'];
export const releaseNames = ['4.0', '4.1', '4.2', '4.3', '4.4', '5.0', '5.1', '5.2', '5.3'];
export const releaseScores = CASES.map((name, i) => { let v = 46 + ((i * 37) % 31); return { id: `t${i}`, name, scores: releaseNames.map((_, r) => { const n = Math.abs(Math.sin((i + 1) * 12.7 + r * 31.4) * 9871.7) % 1; v = Math.round(Math.min(97, Math.max(18, v + (r === 5 ? (i % 3 ? -6 - n * 15 : 9) : r === 6 ? 8 + n * 9 : n * 13 - 3.6)))); return v; }) }; });
export const arcSources = Array.from({ length: 34 }, (_, i) => ({ id: `s${i}`, name: `${['Annual outlook', 'Permit list', 'Price table', 'Site report', 'Interview', 'News item'][i % 6]}, page ${(i * 7) % 40 + 1}` }));
const range = (a: number, b: number) => arcSources.slice(a, b).map((s) => s.id);
export const arcClaims = [
  { id: 'growth', text: 'Storage grew by 9.2 GW in 2025, more than any other source.', from: range(0, 7), color: 6 as const },
  { id: 'price', text: 'Prices fell for the third year in a row, most of all in the South.', from: range(8, 16), color: 2 as const },
  { id: 'permits', text: 'Permits take 14 months on average.', from: [...range(5, 8), ...range(17, 21)], color: 3 as const },
  { id: 'risk', text: 'Two projects are late because of one missing part.', from: range(20, 25), color: 4 as const },
  { id: 'next', text: 'The next large auction is in June.', from: range(27, 32), color: 1 as const },
];
export const spendRows = [{ id: 'read', label: 'Reading', rows: [{ id: 'a', label: 'Reports', amount: '214 pages', value: 96.4 }, { id: 'b', label: 'Web pages', amount: '1,180', value: 41.1 }] }, { id: 'write', label: 'Writing', rows: [{ id: 'c', label: 'Answers', amount: '612', value: 28.5 }, { id: 'd', label: 'Pictures', amount: '9', value: 5.4 }] }, { id: 'check', label: 'Checking', rows: [{ id: 'e', label: 'Claims', amount: '1,904', value: 12.2 }] }];
