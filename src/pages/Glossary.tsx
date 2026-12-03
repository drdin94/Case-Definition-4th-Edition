import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Content } from '../lib/content';

export default function Glossary({ content }: { content: Content }) {
  const [q, setQ] = useState('');
  const items = useMemo(() => {
    const n = q.trim().toLowerCase();
    return content.glossary
      .filter((g) => !n || g.abbr.toLowerCase().includes(n) || g.meaning.toLowerCase().includes(n))
      .sort((a, b) => a.abbr.localeCompare(b.abbr, undefined, { sensitivity: 'base' }));
  }, [content.glossary, q]);

  return (
    <div className="space-y-8">
      <section className="pt-4">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Glossary</h1>
        <p className="mt-3 text-ink-2">Abbreviations used in the 4th edition, with their full meaning.</p>
      </section>

      <label className="sticky top-0 z-10 min-[20em]:top-[7.75rem] flex focus-within:outline focus-within:outline-2 focus-within:outline-[var(--accent)] lg:top-[4.75rem] items-center gap-2 rounded-full border border-line bg-surface px-4 py-3 shadow-sm">
        <Search size={18} className="text-ink-3" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search an abbreviation or meaning"
          className="w-full bg-transparent outline-none placeholder:text-ink-3"
          aria-label="Search glossary"
        />
        <span className="shrink-0 text-xs text-ink-3">{items.length} terms</span>
      </label>

      <dl className="divide-y divide-line border-y border-line">
        {items.map((g) => (
          <div key={g.abbr} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="font-mono text-sm font-semibold text-accent">{g.abbr}</dt>
            <dd className="text-[16px] leading-relaxed text-ink-2">{g.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
