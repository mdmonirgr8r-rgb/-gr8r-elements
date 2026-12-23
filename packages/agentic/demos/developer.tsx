'use client';
import { ApiRequestViewer, ApiResponseViewer } from '@/components/gr8r/api-viewer';
import { CodeBlock, CodeTabs, CopyCommand, SdkExamples, SyntaxHighlight } from '@/components/gr8r/code-block';
import { EventInspector } from '@/components/gr8r/event-inspector';
import { ExecutionTrace } from '@/components/gr8r/execution-trace';
import { JsonTree, JsonViewer } from '@/components/gr8r/json-viewer';
import { LogViewer } from '@/components/gr8r/log-viewer';
import { Terminal } from '@/components/gr8r/terminal';
import { bigJson, code, events, json, logs, spans } from '@/demos/data';
import { bool, demo, num, pick, statuses, text } from '@/demos/kit';

export default {
  'code-block': demo({ title: text('run.ts'), numbers: bool(true), wrap: bool(), mark: bool() }, (v) => <CodeBlock title={v.title} code={code} lang="ts" numbers={v.numbers} wrap={v.wrap} mark={v.mark ? [7] : undefined} />, { width: 660, states: { 'Marked line': { mark: true }, Wrapped: { wrap: true, numbers: false } } }),
  'syntax-highlight': demo({ lang: pick(['ts', 'json', 'python', 'bash']) }, (v) => <pre tabIndex={0} className="overflow-x-auto"><SyntaxHighlight lang={v.lang} code={{ ts: code, json: '{ "run": "run_4821", "ok": true, "ms": 2100 }', python: 'def run(goal: str, limit: int = 5):\n    # Ask before anything is sent\n    return agent.start(goal, limit=limit)', bash: '# start the agent\nnpx agent run --goal "Read the report"' }[v.lang]} /></pre>, { width: 660, states: { JSON: { lang: 'json' }, Python: { lang: 'python' }, Shell: { lang: 'bash' } } }),
  'json-viewer': demo({ view: pick(['tree', 'text']), search: bool(true), large: bool() }, (v) => <JsonViewer title="Run" value={v.large ? bigJson : json} defaultView={v.view} searchable={v.search} />, { width: 620, states: { 'As text': { view: 'text' }, 'Large data': { large: true } } }),
  'json-tree': demo({ depth: num(2, 0, 5), query: text('') }, (v) => <JsonTree value={json} depth={v.depth} query={v.query} label="Run" />, { width: 520, states: { Closed: { depth: 0 }, 'With a search': { query: 'ok', depth: 4 } } }),
  terminal: demo({ status: statuses('success'), exit: num(0, 0, 2) }, (v) => <Terminal title="Tests" status={v.status} exitCode={v.status === 'running' ? undefined : v.exit} onStop={() => {}} lines={[{ kind: 'command', text: 'npm test' }, { text: ' 41 tests passed in 3.2 s' }, { kind: 'command', text: 'npm run build' }, ...(v.exit ? [{ kind: 'error' as const, text: 'src/run.ts(7,12): Property "title" does not exist on type "Step".' }] : [{ text: 'Built in 8.4 s' }])]} />, { width: 620, states: { Running: { status: 'running' }, Failed: { status: 'error', exit: 1 } } }),
  'log-viewer': demo({ height: num(300, 140, 600, 20), empty: bool() }, (v) => <LogViewer entries={v.empty ? [] : logs} height={v.height} />, { width: 820, states: { Empty: { empty: true } } }),
  'event-inspector': demo({ empty: bool() }, (v) => <EventInspector events={v.empty ? [] : events} />, { width: 820, states: { Empty: { empty: true } } }),
  'execution-trace': demo({ title: text('Research run'), empty: bool() }, (v) => <ExecutionTrace title={v.title} spans={v.empty ? [] : spans} />, { width: 820, states: { Empty: { empty: true } } }),
  'api-request-viewer': demo({ method: pick(['POST', 'GET', 'DELETE']), curl: bool(true) }, (v) => <ApiRequestViewer method={v.method} url="https://api.example.com/v1/runs" headers={{ 'Content-Type': 'application/json', Authorization: 'Bearer never-shown' }} body={v.method === 'POST' ? { goal: 'Read the report', limit: 5 } : undefined} curl={v.curl} />, { width: 620, states: { 'Without body': { method: 'GET' } } }),
  'api-response-viewer': demo({ status: pick(['200', '201', '404', '500']) }, (v) => <ApiResponseViewer status={Number(v.status)} statusText={{ '200': 'OK', '201': 'Created', '404': 'Not found', '500': 'Server error' }[v.status]} duration={420} headers={{ 'Content-Type': 'application/json' }} body={Number(v.status) < 400 ? json : { error: 'No run has this id' }} />, { width: 620, states: { 'Not found': { status: '404' } } }),
  'code-tabs': demo({ height: num(420, 120, 600, 20) }, (v) => <CodeTabs maxHeight={v.height} tabs={[{ label: 'run.ts', code, lang: 'ts' }, { label: 'config.json', code: '{\n  "limit": 5,\n  "ask": true\n}', lang: 'json' }]} />, { width: 660 }),
  'copy-command': demo({ command: text('npx shadcn@latest add button'), managers: bool(true) }, (v) => <CopyCommand command={v.command} managers={v.managers} />, { width: 560, states: { 'One line': { managers: false } } }),
  'sdk-examples': demo({ height: num(420, 120, 600, 20) }, (v) => <SdkExamples label="Language" maxHeight={v.height} tabs={[{ label: 'TypeScript', lang: 'ts', code: "const run = await client.runs.create({ goal: 'Read the report' });" }, { label: 'Python', lang: 'python', code: 'run = client.runs.create(goal="Read the report")' }, { label: 'curl', lang: 'bash', code: "curl -X POST https://api.example.com/v1/runs -d '{\"goal\":\"Read the report\"}'" }]} />, { width: 660 }),
};
