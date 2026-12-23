# Shared types and hooks

Props of each component are on its page and in the MCP tool `get_component_props`. This page has what they share.

## Status

Agents, steps, tool calls and workflow nodes use one list of states.

| Status | Word | Moves |
| --- | --- | --- |
| `idle` | Idle | no |
| `thinking` | Thinking | yes |
| `running` | Running | yes |
| `streaming` | Writing | yes |
| `waiting` | Waiting for you | no |
| `paused` | Paused | no |
| `success` | Done | no |
| `warning` | Needs a look | no |
| `error` | Failed | no |
| `cancelled` | Cancelled | no |

`STATUS` in `@/lib/gr8r/types` holds the word, the icon and the color of each one. Change the words there to translate them.

## Data

```ts
interface Agent { id: string; name: string; role?: string; icon?: IconName; image?: string; status?: AgentStatus; model?: string; tools?: string[]; color?: 1 | 2 | 3 | 4 | 5 | 6 }
interface Step { id: string; title: string; status: AgentStatus; agent?: string; detail?: string; at?: string | number; duration?: number; children?: Step[] }
interface ToolCall { id: string; name: string; status: AgentStatus; kind?: 'function' | 'api' | 'mcp'; input?: unknown; output?: unknown; error?: { message: string; code?: string }; duration?: number }
interface ChatMessage { id: string; role: 'user' | 'agent'; content: string; status?: AgentStatus }
```

## Hooks

| Hook | What it does |
| --- | --- |
| `useTheme` | Light, dark or like the device |
| `useCopy` | Copies text and says for two seconds that it did |
| `useTypewriter` | Reveals text over time. Not needed for text that really streams |
| `useStickToEnd` | Follows the end of a list until the reader scrolls up |
| `useVirtual` | Draws only the rows in view |
| `useElapsed` | Milliseconds since a moment, while something runs |
| `useControlled` | State that the parent may hold |
| `useReducedMotion` | True when the device asks for less motion |
| `useIsPhone` | True below 640 px |
| `useSize` | Width and height of an element |

## Layout of workflows

`@/lib/gr8r/graph` has pure functions that also run on a server: `layered`, `radial`, `bounds`, `connect` and `closesLoop`.

## Messages

`toast({ title, tone })` works from any place once `<Toaster />` stands near the root.

## Errors

Put `<ErrorBoundary name="The workflow">` around parts that draw data you do not control. One broken part then does not take the page with it.
