'use client';
import { Button } from '@/components/gr8r/button';
import { ApiCall, FunctionCall, JsonInputViewer, JsonOutputViewer, McpToolCard, ToolCallCard, ToolError, ToolExecution, ToolExecutionTimeline, ToolInput, ToolOutput, ToolResult } from '@/components/gr8r/tool-call';
import { apiCall, bigJson, calls, failedCall, longText, runningCall, searchCall } from '@/demos/data';
import { bool, demo, statuses, pick, text } from '@/demos/kit';

export default {
  'tool-call-card': demo({ state: pick(['success', 'running', 'error']), open: bool(true), purpose: text('Find pages about grid batteries') }, (v) => <ToolCallCard call={{ success: searchCall, running: runningCall, error: failedCall }[v.state]} purpose={v.purpose || undefined} defaultOpen={v.open} onRetry={() => {}} />, { width: 620, states: { Closed: { open: false }, Running: { state: 'running', purpose: '', open: false }, Failed: { state: 'error', purpose: '' } } }),
  'tool-execution': demo({ status: statuses() }, (v) => <ToolExecution call={{ ...runningCall, status: v.status }} onCancel={() => {}} />, { width: 520, states: { Done: { status: 'success' }, Failed: { status: 'error' } } }),
  'tool-input': demo({ title: text('Input') }, (v) => <ToolInput title={v.title} value={searchCall.input} />, { width: 520 }),
  'tool-output': demo({ kind: pick(['data', 'text', 'large']) }, (v) => <ToolOutput value={{ data: searchCall.output, text: '14 pages found, 6 kept.\nThe rest was older than 2024.', large: bigJson }[v.kind]} />, { width: 520, states: { 'Plain text': { kind: 'text' }, 'Large data': { kind: 'large' } } }),
  'function-call': demo({ status: statuses('success'), open: bool() }, (v) => <FunctionCall call={{ ...searchCall, status: v.status }} defaultOpen={v.open} />, { width: 620, states: { Open: { open: true }, Running: { status: 'running' } } }),
  'api-call': demo({ status: statuses('success'), open: bool() }, (v) => <ApiCall call={{ ...apiCall, status: v.status }} defaultOpen={v.open} />, { width: 620, states: { Open: { open: true }, Running: { status: 'running' } } }),
  'mcp-tool-card': demo({ state: pick(['waiting', 'running', 'error']) }, (v) => <McpToolCard call={v.state === 'error' ? failedCall : { ...runningCall, status: v.state }} purpose={v.state === 'waiting' ? 'Wants to open a page' : undefined} actions={v.state === 'waiting' ? <><Button size="sm" variant="primary">Allow once</Button><Button size="sm" variant="ghost">Do not allow</Button></> : undefined} onRetry={() => {}} />, { width: 620, states: { Running: { state: 'running' }, Failed: { state: 'error' } } }),
  'tool-error': demo({ message: text('The folder "reports" is read only.'), code: text('EACCES'), retrying: bool() }, (v) => <ToolError message={v.message} code={v.code || undefined} retrying={v.retrying} onRetry={() => {}} />, { width: 520, states: { 'Trying again': { retrying: true }, 'Many lines': { message: `${longText}\n\n${longText}` } } }),
  'tool-result': demo({ status: pick(['success', 'warning']), data: bool(true) }, (v) => <ToolResult status={v.status} summary="6 of 14 pages were kept. The rest was older than 2024." value={v.data ? searchCall.output : undefined} />, { width: 520, states: { 'Needs a look': { status: 'warning' }, 'Without data': { data: false } } }),
  'tool-execution-timeline': demo({ failed: bool() }, (v) => <ToolExecutionTimeline calls={v.failed ? [searchCall, failedCall] : calls} onRetry={() => {}} />, { width: 620, states: { Failed: { failed: true } } }),
  'json-input-viewer': demo({ title: text('Arguments') }, (v) => <JsonInputViewer title={v.title} value={searchCall.input} />, { width: 520 }),
  'json-output-viewer': demo({ large: bool() }, (v) => <JsonOutputViewer title="Result" value={v.large ? bigJson : searchCall.output} />, { width: 520, states: { 'Large data': { large: true } } }),
};
