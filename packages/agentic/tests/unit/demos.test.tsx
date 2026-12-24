import { render } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { entries } from '@/catalog';
import { defaults, type Demo } from '@/demos/kit';

const demos: Record<string, Demo> = Object.assign({}, ...(await Promise.all([...new Set(entries.map((e) => e.module))].map(async (c) => (await import(`../../demos/${c}.tsx`)).default))));
describe.each(entries.map((e) => [e.id]))('%s', (id) => {
  const d = demos[id], all = Object.entries({ Default: {}, ...d.states });
  it('draws every state in the browser without a warning', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const [, v] of all) { const { container, unmount } = render(createElement(() => d.render({ ...defaults(d.controls), ...v }))); expect(container.innerHTML.length).toBeGreaterThan(10); unmount(); }
    if (id !== 'error-boundary') expect(error.mock.calls.map((c) => String(c[0]).slice(0, 200))).toEqual([]);
    error.mockRestore();
  });
  /* An error boundary cannot catch on a server, by design of React. */
  it.skipIf(id === 'error-boundary')('draws every state on a server', () => { for (const [, v] of all) expect(renderToString(createElement(() => d.render({ ...defaults(d.controls), ...v }))).length).toBeGreaterThan(10); });
});
