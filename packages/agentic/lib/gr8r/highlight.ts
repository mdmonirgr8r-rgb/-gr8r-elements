/** A small highlighter for the languages that agents show most. It never throws: text it does not know stays plain. */
export type Lang = 'ts' | 'tsx' | 'js' | 'json' | 'bash' | 'python' | 'text';
export type TokenKind = 'plain' | 'comment' | 'string' | 'number' | 'keyword' | 'name' | 'mark';
export interface Token {
  kind: TokenKind;
  text: string;
}
const JS =
  'as async await break case catch class const continue default delete do else export extends finally for from function if implements import in instanceof interface let new of return satisfies static switch this throw try type typeof var void while yield true false null undefined';
const PY =
  'and as assert async await break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with yield True False None self';
const words = (l: string) => `\\b(?:${l.split(' ').join('|')})\\b`;
const rule = (comment: string, string: string, keyword: string) =>
  new RegExp(
    `(${comment})|(${string})|(\\b\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?\\b)|(${keyword})|([A-Za-z_$][\\w$]*(?=\\s*\\())|([{}()[\\],;:=<>|&+*/!?.-]+)`,
    'g',
  );
const STR = '"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'',
  RULES: Partial<Record<Lang, RegExp>> = {
    ts: rule('\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/', `${STR}|\`(?:[^\`\\\\]|\\\\.)*\``, words(JS)),
    json: rule('(?!)', STR, words('true false null')),
    bash: rule(
      '(?:^|(?<=\\s))#[^\\n]*',
      STR,
      words(
        'if then else fi for do done case esac function export sudo npx npm pnpm yarn bunx cd curl git claude codex',
      ),
    ),
    python: rule('#[^\\n]*', `"""[\\s\\S]*?"""|${STR}`, words(PY)),
  };
const KIND: TokenKind[] = ['comment', 'string', 'number', 'keyword', 'name', 'mark'];
export function tokenize(code: string, lang: Lang): Token[] {
  const r = RULES[lang === 'tsx' || lang === 'js' ? 'ts' : lang];
  if (!r || code.length > 200_000) return [{ kind: 'plain', text: code }];
  const out: Token[] = [];
  let at = 0;
  for (const m of code.matchAll(r)) {
    if (m.index > at) out.push({ kind: 'plain', text: code.slice(at, m.index) });
    const i = m.slice(1).findIndex((x) => x !== undefined);
    let kind = KIND[i];
    if (
      lang === 'json' &&
      kind === 'string' &&
      /^\s*:/.test(code.slice(m.index + m[0].length, m.index + m[0].length + 4))
    )
      kind = 'name';
    out.push({ kind, text: m[0] });
    at = m.index + m[0].length;
  }
  if (at < code.length) out.push({ kind: 'plain', text: code.slice(at) });
  return out;
}
/** Tokens for each line, so that lines can be numbered, marked and drawn one by one. */
export function lines(code: string, lang: Lang): Token[][] {
  const out: Token[][] = [[]];
  for (const t of tokenize(code, lang))
    t.text.split('\n').forEach((p, i) => {
      if (i) out.push([]);
      if (p) out[out.length - 1].push({ kind: t.kind, text: p });
    });
  return out;
}
