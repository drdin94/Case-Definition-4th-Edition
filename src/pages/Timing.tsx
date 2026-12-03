import { ArrowRight, FlaskConical } from 'lucide-react';
import type { Content } from '../lib/content';
import { TIMING_LABEL, TIMING_ORDER, timingNote, timingOf } from '../lib/content';
import { TimingBadge } from '../components/ui';

export default function Timing({ content }: { content: Content }) {
  const groups = TIMING_ORDER.map((key) => ({
    key,
    items: content.diseases.filter((d) => timingOf(d) === key).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-12">
      <section className="pt-4">
        <h1 className="h-display text-4xl font-semibold sm:text-6xl">When to notify</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          How quickly each disease must be notified to the District Health Office, from the surveillance table in the 4th
          edition. Some are notified by laboratories or only as clusters.
        </p>
        <nav aria-label="Jump to timing group" className="mt-6 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.key} href={`#/timing`} onClick={(e) => { e.preventDefault(); document.getElementById(`t-${g.key}`)?.scrollIntoView(); /* CSS scroll-behavior decides: smooth, or instant with reduced motion */ }}
              className="focus-ring inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-sm ring-1 ring-line transition hover:bg-line">
              {TIMING_LABEL[g.key]} <span className="tabular ml-2 text-ink-3">{g.items.length}</span>
            </a>
          ))}
        </nav>
      </section>

      {groups.map((g) => (
        <section key={g.key} id={`t-${g.key}`} aria-labelledby={`h-${g.key}`} className="scroll-mt-32">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <h2 id={`h-${g.key}`} className="flex items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              <TimingBadge timing={g.key} size="lg" />
            </h2>
            <span className="tabular text-sm text-ink-3">{g.items.length} {g.items.length === 1 ? 'disease' : 'diseases'}</span>
          </div>
          <ul className="grid gap-x-12 lg:grid-cols-2">
            {g.items.map((d) => {
              const note = timingNote(d);
              return (
                <li key={d.id} className="border-b border-line">
                  <a href={`#/disease/${d.id}`} className="focus-ring group flex min-h-14 items-center justify-between gap-4 py-3.5 hover:text-accent">
                    <span className="min-w-0">
                      <span className="block font-medium leading-snug">{d.name}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
                        <span>{d.notify?.type ?? 'Not in the surveillance table'}</span>
                        {note && <span className="font-medium text-ink-2">{note}</span>}
                        {d.notify && (
                          <span className="inline-flex items-center gap-1">
                            <FlaskConical size={13} aria-hidden /> Lab confirmation {d.notify.labRequired ? 'required' : 'not required'}
                          </span>
                        )}
                      </span>
                    </span>
                    <ArrowRight size={18} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
