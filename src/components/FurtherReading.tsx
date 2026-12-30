import { SourceLink } from "@/components/SourceLink";
import { loadFurtherReading } from "@/lib/further-reading";

export function FurtherReading({ page }: { page: string }) {
  const items = loadFurtherReading(page);
  if (items.length === 0) return null;

  return (
    <section className="space-y-4" aria-labelledby={`further-reading-${page}`}>
      <div>
        <p className="kicker">Further reading</p>
        <h2 id={`further-reading-${page}`} className="mt-2 section-title">
          A few pieces that sit next to these notes
        </h2>
        <p className="lede mt-2">
          Outside pages that line up with the runs here. I am not affiliated with any of them.
        </p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.url} className="rounded-2xl border border-line bg-bg-card p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              {item.outlet} · {item.year}
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-tight">
              <SourceLink href={item.url}>{item.title}</SourceLink>
            </h3>
            <p className="mt-2 text-base leading-7 text-text-secondary">{item.relation}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
