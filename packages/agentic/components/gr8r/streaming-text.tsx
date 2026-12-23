'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { CodeBlock } from '@/components/gr8r/code-block';
import type { Lang } from '@/lib/gr8r/highlight';
import { cn } from '@/lib/gr8r/utils';

const LANG: Record<string, Lang> = {
  ts: 'ts',
  typescript: 'ts',
  tsx: 'tsx',
  jsx: 'tsx',
  js: 'js',
  javascript: 'js',
  json: 'json',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
  python: 'python',
  py: 'python',
};
const SAFE = /^(https?:|mailto:|\/|#)/i;
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\))/g).map((p, i) => {
    if (/^`[^`]+`$/.test(p))
      return (
        <code key={i} className="rounded-g-xs bg-g-sunken px-1 py-0.5 font-g-mono text-[.9em] break-words">
          {p.slice(1, -1)}
        </code>
      );
    if (/^\*\*[^*]+\*\*$/.test(p))
      return (
        <strong key={i} className="font-semibold">
          {p.slice(2, -2)}
        </strong>
      );
    const l = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
    /* A model can write any address. Only web, mail and page links become links. */
    if (l)
      return SAFE.test(l[2]) ? (
        <a
          key={i}
          href={l[2]}
          rel="noreferrer noopener"
          className="underline decoration-g-line-strong underline-offset-3 hover:decoration-current"
        >
          {l[1]}
        </a>
      ) : (
        l[1]
      );
    return p;
  });
}
/** A new block begins at an empty line, at a heading, and where a list begins or ends. */
function blocks(text: string): string[] {
  const kind = (l: string) =>
      /^#{1,4}\s/.test(l) ? 'h' : /^\s*[-*]\s/.test(l) ? 'u' : /^\s*\d+[.)]\s/.test(l) ? 'o' : 'p',
    out: string[] = [];
  let last = '';
  for (const l of text.split('\n')) {
    if (!l.trim()) {
      last = '';
      continue;
    }
    const k = kind(l);
    if (k === last && k !== 'h') out[out.length - 1] += `\n${l}`;
    else out.push(l);
    last = k;
  }
  return out;
}
export interface StreamingTextProps {
  /** What has arrived so far. Paragraphs, lists, headings, bold, `code`, links and code blocks are drawn; HTML is shown as text. */
  text: string;
  /** Shows the caret and holds back screen reader output until the text is complete. */
  streaming?: boolean;
  className?: string;
}
/** Text from an agent, drawn while it arrives. Half-finished markup never flashes as broken layout. */
export function StreamingText({ text, streaming = false, className }: StreamingTextProps) {
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (!streaming && said === '…') setSaid(text);
    if (streaming && said !== '…') setSaid('…');
  }, [streaming, text, said]);
  const parts = text.split(/(```[^\n]*\n[\s\S]*?(?:\n```|$))/g).filter((p) => p.trim()),
    caret = streaming && (
      <span
        aria-hidden
        className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[.18em] animate-g-caret bg-g-accent"
      />
    );
  const block = (b: string, key: string, last: boolean) => {
    const lines = b.split('\n'),
      h = /^(#{1,4})\s+(.*)/.exec(b),
      end = last ? caret : null;
    /* The marks of a heading arrive before its words. */
    if (/^#{1,4}\s*$/.test(b)) return end ? <p key={key}>{end}</p> : null;
    if (h && lines.length === 1)
      return (
        <p key={key} role="heading" aria-level={Math.min(6, h[1].length + 2)} className="text-g-h6 text-g-ink">
          {inline(h[2])}
          {end}
        </p>
      );
    if (lines.every((l) => /^\s*([-*]|\d+[.)])\s+/.test(l))) {
      const L = /^\s*\d/.test(lines[0]) ? 'ol' : 'ul';
      return (
        <L
          key={key}
          className={cn('grid gap-1 pl-5', L === 'ol' ? 'list-decimal' : 'list-disc', 'marker:text-g-faint')}
        >
          {lines.map((l, i) => (
            <li key={i} className="pl-1">
              {inline(l.replace(/^\s*([-*]|\d+[.)])\s+/, ''))}
              {i === lines.length - 1 && end}
            </li>
          ))}
        </L>
      );
    }
    return (
      <p key={key} className="whitespace-pre-wrap">
        {inline(b)}
        {end}
      </p>
    );
  };
  return (
    <div
      className={cn('grid min-w-0 gap-3 text-g-body break-words text-g-ink', className)}
      aria-busy={streaming || undefined}
    >
      {parts.map((p, i) => {
        const last = i === parts.length - 1,
          f = /^```([^\n]*)\n([\s\S]*)$/.exec(p);
        if (f)
          return (
            <CodeBlock
              key={i}
              title={f[1].trim() || undefined}
              lang={LANG[f[1].trim().toLowerCase()] ?? 'text'}
              code={f[2].replace(/\n?```$/, '')}
            />
          );
        const bs = blocks(p);
        return bs.map((b, k) => block(b, `${i}.${k}`, last && k === bs.length - 1));
      })}
      {!parts.length && caret && <p>{caret}</p>}
      <span role="status" className="sr-only">
        {streaming ? 'Writing an answer' : said && said !== '…' ? 'Answer complete' : ''}
      </span>
    </div>
  );
}
