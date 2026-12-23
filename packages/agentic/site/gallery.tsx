'use client';
import type { Category } from '@/catalog';
import { useDemo } from '@/site/load-demo';
import { Live } from '@/site/stage';
function One({ id, name, category }: { id: string; name: string; category: Category }) {
  const d = useDemo(id, category);
  return (
    <section id={id} data-ready={d ? '' : undefined} aria-label={name}>
      <h2 className="mb-3 text-g-h6">{name}</h2>
      {d && (
        <div className="grid gap-5">
          {Object.entries({ Default: {}, ...d.states }).map(([s, v]) => (
            <div key={s} className="min-w-0">
              <p className="mb-1.5 text-g-caption text-g-muted">{s}</p>
              <div className="min-w-0" style={{ maxWidth: d.width }}>
                <Live demo={d} values={v} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function Gallery({ category, items }: { category: Category; items: { id: string; name: string }[] }) {
  return (
    <div className="grid gap-12">
      {items.map((i) => (
        <One key={i.id} {...i} category={category} />
      ))}
    </div>
  );
}
