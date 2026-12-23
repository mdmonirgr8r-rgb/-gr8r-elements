import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/gr8r/badge';
import { CodeBlock, CopyCommand } from '@/components/gr8r/code-block';
import { Collapsible } from '@/components/gr8r/collapsible';
import { examples } from '@/examples/list';
import { byId, closure, installCommand, npmDependencies, registry } from '@/lib/site/registry';
import { siteUrl } from '@/lib/server/site-url';
import { I } from '@/components/ui';
import { FavoriteButton } from '@/components/library/marks';
import { Playground } from '@/site/playground';

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = byId.get((await params).id);
  return i ? { title: i.name, description: i.description } : {};
}
const CHECK: [string, RegExp][] = [
  ['hover', /\bhover:/],
  ['keyboard focus', /focus-visible:|focus-within:/],
  ['pressed', /\bactive:|aria-pressed/],
  ['disabled', /disabled[:=}]/],
  ['loading', /loading/],
];
export default async function Page({ params }: P) {
  const i = byId.get((await params).id);
  if (!i) notFound();
  const base = await siteUrl(),
    command = installCommand(i.id, base),
    files = closure(i.source),
    own = registry.files[i.path],
    src = own + (/gr8r\/button'/.test(own) ? registry.files['components/gr8r/button.tsx'] : ''),
    interactions = CHECK.filter(([, r]) => r.test(src)).map(([n]) => n),
    importLine = `import { ${i.exports.join(', ')} } from '@/components/gr8r/${i.source}';`;
  const rich = Object.entries(i.code)
      .filter(([k]) => k !== 'Default')
      .sort((a, b) => b[1].length - a[1].length)[0],
    used = examples.filter((e) => e.components.includes(i.id)),
    at = registry.items.indexOf(i),
    prev = registry.items[at - 1],
    next = registry.items[at + 1];
  return (
    <>
      <article className="agentic">
        <Link href="/components" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <I n="arrow-left" size={14} />
          Components
        </Link>
        <header>
          <p className="text-sm text-muted">Agentic Component Library, {registry.categories[i.category]}</p>
          <h1 className="mt-0.5 text-[26px] leading-8 font-semibold tracking-tight">
            {i.name}
            <FavoriteButton item={{ kind: 'component', id: `agentic-${i.id}` }} name={i.name} className="ml-2 !inline-grid align-middle hover:!bg-subtle" />
          </h1>
          <p className="mt-2 max-w-[62ch] text-[15px] text-muted">{i.description}</p>
          {i.deprecated && (
            <p role="note" className="mt-3 text-g-body text-g-waiting">
              Deprecated since {i.deprecated.since}. Use {i.deprecated.use}.
            </p>
          )}
          <ul aria-label="Facts" className="mt-4 flex flex-wrap gap-1.5">
            {[`Version ${i.version}`, 'React', 'Light and dark', 'Phone to desktop'].map((x) => (
              <li key={x}>
                <Badge variant="outline">{x}</Badge>
              </li>
            ))}
          </ul>
        </header>
        <section id="preview" aria-label="Live preview" className="mt-7">
          <Playground
            item={{
              id: i.id,
              name: i.name,
              category: i.category,
              states: i.states,
              code: i.code,
              props: i.props,
              notes: i.notes,
              command,
              importLine,
              interactions,
            }}
          />
        </section>
        <div className="prose-doc mt-4 min-w-0">
          <h2 id="installation">Installation</h2>
          <p>This copies the source into your project, with everything it needs.</p>
          <div className="mt-4 max-w-3xl">
            <CopyCommand command={command} managers />
          </div>
          <h2 id="import">Import</h2>
          <CodeBlock className="mt-4 max-w-3xl" lang="ts" title="Import" code={importLine} />
          <h2 id="basic">Basic usage</h2>
          <p>Complete and ready to paste, sample data included.</p>
          <CodeBlock className="mt-4" lang="tsx" title="example.tsx" code={i.code.Default} />
          <h2 id="advanced">Advanced usage</h2>
          {rich ? (
            <>
              <p>The same component in the state “{rich[0]}”.</p>
              <Collapsible className="mt-3" summary={<span className="text-g-label">Show the code</span>}>
                <CodeBlock className="mt-3" lang="tsx" title={`${rich[0]}.tsx`} code={rich[1]} />
              </Collapsible>
            </>
          ) : (
            <p>There is no second form of this component. Its props cover all settings.</p>
          )}
          {used.length > 0 && (
            <p>
              See it in a whole screen:{' '}
              {used.map((e, k) => (
                <span key={e.id}>
                  {k > 0 && ', '}
                  <Link href={`/components/screens/${e.id}`}>{e.name}</Link>
                </span>
              ))}
              .
            </p>
          )}
          <h2 id="responsive">Responsive behavior</h2>
          <p>{i.notes.responsive}</p>
          <h2 id="states">Interaction states</h2>
          <p>
            {interactions.length
              ? `Drawn for ${interactions.join(', ')}. `
              : 'It shows information and has nothing to press. '}
            {i.states.length > 1 &&
              `Settings with their own look: ${i.states.filter((s) => s !== 'Default').join(', ')}.`}
          </p>
          <h2 id="dependencies">Dependencies</h2>
          <p>
            Packages:{' '}
            {npmDependencies(i.source).map((n, k) => (
              <span key={n}>
                {k > 0 && ', '}
                <code>
                  {n} {registry.versions[n]}
                </code>
              </span>
            ))}
            . Needs React 19 and Tailwind CSS 4.
          </p>
          <p>
            Files:{' '}
            {files.map((u, k) => (
              <span key={u.name}>
                {k > 0 && ', '}
                <code>{u.path}</code>
              </span>
            ))}
            .
          </p>
          <h2 id="source">Source</h2>
          <Collapsible className="mt-3" summary={<span className="text-g-label">{i.path}</span>}>
            <CodeBlock className="mt-3" lang="tsx" title={i.path} code={own} maxHeight={640} />
          </Collapsible>
          <h2 id="versions">Versions</h2>
          <p>
            {i.version}, unchanged since {i.since}.
          </p>
        </div>
        <nav
          aria-label="Next components"
          className="mt-12 flex justify-between gap-4 border-t border-g-line pt-5 text-g-label"
        >
          {prev ? (
            <Link href={`/components/${prev.id}`} className="hover:text-g-accent">
              <span className="block text-g-caption text-g-muted">Before</span>
              {prev.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/components/${next.id}`} className="text-right hover:text-g-accent">
              <span className="block text-g-caption text-g-muted">Next</span>
              {next.name}
            </Link>
          )}
        </nav>
      </article>
    </>
  );
}
