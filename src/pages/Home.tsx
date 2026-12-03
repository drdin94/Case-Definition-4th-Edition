import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import type { Content, Disease } from '../lib/content';
import { notifyTone, timingOf } from '../lib/content';
import { StatusPill, TimingBadge } from '../components/ui';

type Filter = 'all' | 'new' | 'changed' | 'mandatory' | 'lab';

// Kept while the tab is open, so coming back from a disease does not reset the list.
const saved = { q: '', filter: 'all' as Filter };

export default function Home({ content }: { content: Content }) {
  const [q, setQ] = useState(saved.q);
  const [filter, setFilter] = useState<Filter>(saved.filter);
  useEffect(() => { Object.assign(saved, { q, filter }); }, [q, filter]);
  const { meta, diseases } = content;

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return diseases
      .filter((d) => {
        if (needle && !d.name.toLowerCase().includes(needle) && !d.icd.toLowerCase().includes(needle)) return false;
        if (filter === 'new') return d.compare.status === 'new';
        if (filter === 'changed') return d.compare.status === 'minor' || d.compare.status === 'revised';
        if (filter === 'mandatory') return !!d.notify && notifyTone(d.notify.type) === 'mandatory';
        if (filter === 'lab') return !!d.notify?.labRequired;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [diseases, q, filter]);

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'new', label: 'New' },
    { id: 'changed', label: 'Changed' },
    { id: 'mandatory', label: 'Mandatory' },
    { id: 'lab', label: 'Lab confirmation' },
  ];

  return (
    <div className="space-y-12">
      <section className="pt-6 text-center sm:pt-12">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl font-semibold tracking-tight sm:text-6xl"
        >
          Find a case definition
        </motion.h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-2">
          Each of the {meta.diseaseCount} diseases shows how fast to notify, whether the lab must confirm it, and what changed since the 3rd edition.
        </p>

        <p className="tabular mt-8 text-sm text-ink-3">
          <span className="text-ink">{meta.diseaseCount}</span> diseases · <span className="text-ink">{meta.newCount}</span> new ·{' '}
          <span className="text-ink">{meta.changedCount}</span> changed · <span className="text-ink">{meta.unchangedCount}</span> unchanged
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#/timing" className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-fill px-5 text-sm font-medium text-white transition hover:brightness-90">
            Diseases by notification time
          </a>
          <a href="#/changes" className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-medium transition hover:bg-bg">
            What changed <ArrowRight size={16} aria-hidden />
          </a>
        </div>
      </section>

      <section aria-labelledby="index-title">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="index-title" className="text-2xl font-semibold tracking-tight">Disease index</h2>
            <p className="text-sm text-ink-3">{list.length} of {diseases.length} shown</p>
          </div>
          <label className="focus-within:outline-2 focus-within:outline-[var(--accent)] focus-within:outline flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 sm:w-80">
            <Search size={16} className="text-ink-3" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by name or ICD-11 code"
              className="w-full bg-transparent text-base outline-none placeholder:text-ink-3"
              aria-label="Filter diseases"
            />
          </label>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`focus-ring min-h-11 rounded-full px-4 text-sm transition ${
                filter === f.id ? 'bg-ink text-bg' : 'bg-surface text-ink-2 hover:bg-line'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {list.map((d) => (
            <DiseaseRow key={d.id} d={d} />
          ))}
        </ul>
        {list.length === 0 && (
          <div className="py-16 text-center text-ink-3">
            <p>No diseases match this filter.</p>
            <button onClick={() => { setQ(''); setFilter('all'); }} className="focus-ring mt-3 min-h-11 px-3 text-accent">Show all diseases</button>
          </div>
        )}
      </section>
    </div>
  );
}

function DiseaseRow({ d }: { d: Disease }) {
  return (
    <li>
      <a
        href={`#/disease/${d.id}`}
        className="focus-ring group flex min-h-14 items-center justify-between gap-4 py-4 transition-colors hover:text-accent"
      >
        <span className="min-w-0">
          <span className="block font-medium leading-snug">{d.name}</span>
          <span className="tabular mt-0.5 block font-mono text-xs text-ink-3">{d.icd}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className="hidden md:inline-flex"><StatusPill status={d.compare.status} /></span>
          <TimingBadge timing={timingOf(d)} />
          <ArrowRight size={18} className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
        </span>
      </a>
    </li>
  );
}
