# Connect your agent

The components do not know any AI provider. They take plain data. An adapter is a small function in your code that turns the events of your provider into the types of this library.

## The events

```ts
type AgentEvent =
  | { type: 'status'; status: AgentStatus; label?: string }
  | { type: 'text'; delta: string }
  | { type: 'reasoning'; delta: string }
  | { type: 'tool'; call: ToolCall }
  | { type: 'approval'; id: string; title: string; risk: Risk; detail?: string }
  | { type: 'done' }
  | { type: 'error'; message: string };
```

## An adapter

This one reads lines of JSON from your own server. Keep keys on the server and never in the browser.

```ts
export async function* readAgent(goal: string, signal: AbortSignal): AsyncGenerator<AgentEvent> {
  const res = await fetch('/api/agent', { method: 'POST', body: JSON.stringify({ goal }), signal });
  if (!res.ok || !res.body) {
    yield { type: 'error', message: `The agent answered with ${res.status}` };
    return;
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const lines = (rest + value).split('\n');
    rest = lines.pop() ?? '';
    for (const line of lines) if (line) yield JSON.parse(line) as AgentEvent;
  }
  yield { type: 'done' };
}
```

## Use it

```tsx
for await (const event of readAgent(goal, controller.signal)) {
  if (event.type === 'text') setText((t) => t + event.delta);
  if (event.type === 'tool') setCalls((all) => [...all.filter((c) => c.id !== event.call.id), event.call]);
  if (event.type === 'approval') setApproval(event);
  if (event.type === 'error') setError(event.message);
}
```

## Rules for approvals

- The server has to wait. An approval that is only a button in the browser protects nothing.
- Show the exact facts that will be used: recipient, amount, file.
- Send the id of the approval back, and check on the server that the facts did not change.
