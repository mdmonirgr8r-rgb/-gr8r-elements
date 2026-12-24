/** What is in the library. Props, dependencies, states and examples are not written here: scripts/registry.ts reads them from the code. */
import { AGENTS } from './agents';
import { CORE } from './core';
import { NOTES as BASE, type Note } from './notes';
import { MORE } from './notes-more';
import { PRODUCT } from './product';

export const VERSION = '3.0.0';
export const CATEGORIES = {
  agents: 'Agent orchestration', conversation: 'Conversation', approvals: 'Human in the loop', reasoning: 'Reasoning and decisions', memory: 'Memory and context', models: 'Models and inference',
  tools: 'Tools and integrations', workflow: 'Workflow and automation', analytics: 'Analytics', core: 'Core UI', security: 'Security and trust',
} as const;
export type Category = keyof typeof CATEGORIES;
export type Interaction = 'static' | 'interactive' | 'animated';
export interface Entry { id: string; name: string; category: Category; /** File in demos/ that shows it. */ module: string; source: string; exports: string[]; description: string; /** Other names people search for. */ aliases: string[]; interaction: Interaction; /** Other categories whose filter also finds it. */ also: Category[]; since: string; /** Set when a component is on its way out. */ deprecated?: { since: string; use: string } }

/* id | name | demo module | source | exports | description | other names | s, i or a | also found under | since */
const KIND = { s: 'static', i: 'interactive', a: 'animated' } as const;
const T = [AGENTS, PRODUCT, CORE];
export const entries: Entry[] = (Object.keys(CATEGORIES) as Category[]).flatMap((category) =>
  T.flatMap((t) => (t[category] ?? '').trim().split('\n').filter(Boolean)).map((l) => {
    const [id, name, module, source, ex, description, aliases = '', kind = 's', also = '', since = '1.0.0'] = l.split('|');
    return { id, name, category, module, source, exports: ex.split(','), description, aliases: aliases.split(',').filter(Boolean), interaction: KIND[(kind || 's') as 's'], also: also.split(',').filter(Boolean) as Category[], since };
  }),
);
export const NOTES: Record<string, Note> = { ...BASE, ...MORE };
