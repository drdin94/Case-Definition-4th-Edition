import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Content, Disease } from '../lib/content';
import { SUMMARY } from '../lib/summary';
import { StatusPill, TimingBadge } from '../components/ui';
import { timingOf } from '../lib/content';

// Same colours as the timing badges elsewhere: red for 24 hours, yellow for 7 days.
function timingBadge(d: Disease, muted: boolean) {
  const t = timingOf(d);
  if (t === '24h' || t === 'immediate') return 'bg-[var(--urgent)] text-white';
  if (t === '7d') return 'bg-[var(--soon)] text-[var(--on-soon)]';
  return muted ? 'bg-bg text-ink ring-1 ring-line' : 'bg-[var(--urgent)] text-white';
}

function TimingGroup({ title, items, muted = false }: { title: string; items: Disease[]; muted?: boolean }) {
  return (
    <div className="mt-8">
      <h3 className={`text-lg font-semibold ${muted ? 'text-ink-2' : 'text-[var(--removed)]'}`}>{title}</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {items.map((d) => (
          <li key={d.id}>
            <a href={`#/disease/${d.id}`} className="focus-ring group block py-4 hover:text-accent">
              <span className="font-medium">{d.name}</span>
              <span className="tabular mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-full bg-bg px-2.5 py-0.5 text-ink-2 ring-1 ring-line">
                  3rd edition: {d.prevNotify?.within ?? 'not stated'}
                </span>
                <span aria-hidden className="text-ink-3">→</span>
                <span className={`rounded-full px-2.5 py-0.5 font-semibold ${timingBadge(d, muted)}`}>
                  4th edition: {d.notify?.within ?? 'not stated'}
                </span>
              </span>
              {d.prevNotify?.quote ? (
                <span className="mt-2 block text-sm leading-relaxed text-ink-3">3rd edition text: “{d.prevNotify.quote}”</span>
              ) : (
                <span className="mt-2 block text-sm text-ink-3">The 3rd edition does not give a notification time for this disease.</span>
              )}
              {d.whoQuote && (
                <span className="mt-2 block text-sm leading-relaxed text-ink-2">4th edition text: “{d.whoQuote}”</span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Summary({ newOnes }: { newOnes: Disease[] }) {
  return (
    <div className="space-y-6">
      {SUMMARY.map((group) => (
        <section key={group.heading} className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">{group.heading}</h2>
          <ul className="mt-4 divide-y divide-line">
            {group.points.map((p) => (
              <li key={p.title} className="py-4">
                <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                  {p.id ? <a href={`#/disease/${p.id}`} className="focus-ring inline-flex min-h-11 items-center hover:text-accent hover:underline">{p.title}</a> : p.title}
                  {p.important && <span className="rounded-full bg-[var(--urgent)] px-2.5 py-0.5 text-xs font-semibold text-white">Important</span>}
                </h3>
                <dl className="mt-2 grid gap-3 text-[15px] leading-relaxed sm:grid-cols-2 sm:gap-6">
                  <div><dt className="text-sm text-ink-3">3rd edition</dt><dd className="text-ink-2">{p.before}</dd></div>
                  <div><dt className="text-sm text-ink-3">4th edition</dt><dd className="font-medium text-ink">{p.after}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
          {newOnes.length} diseases new in the 4th edition
          <span className="rounded-full bg-[var(--urgent)] px-2.5 py-0.5 text-xs font-semibold tracking-normal text-white">Important</span>
        </h2>
        <ul className="mt-4 divide-y divide-line">
          {newOnes.map((d) => (
            <li key={d.id}>
              <a href={`#/disease/${d.id}`} className="focus-ring flex flex-wrap items-center justify-between gap-3 py-3.5 hover:text-accent">
                <span>
                  <span className="block font-medium">{d.name}</span>
                  <span className="block text-sm text-ink-3">{d.notify?.type} · notify: {d.who}</span>
                </span>
                <TimingBadge timing={timingOf(d)} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

type Tab = 'summary' | 'new' | 'changed';

// Kept while the tab is open, so coming back from a disease finds the same list at the same place.
let lastTab: Tab = 'summary';

export default function Changes({ content }: { content: Content }) {
  const [tab, setTab] = useState<Tab>(lastTab);
  useEffect(() => { lastTab = tab; }, [tab]);
  const { meta, diseases } = content;

  const groups = useMemo(() => {
    const news = diseases.filter((d) => d.compare.status === 'new');
    const changed = diseases
      .filter((d) => d.compare.status === 'minor' || d.compare.status === 'revised')
      .sort((a, b) => {
        const ca = a.compare.counts, cb = b.compare.counts;
        return cb.edited + cb.new + cb.removed - (ca.edited + ca.new + ca.removed);
      });
    return { new: news, changed };
  }, [diseases]);

  const shorter = diseases.filter((d) => d.timingChange === 'shortened');
  const longer = diseases.filter((d) => d.timingChange === 'lengthened');
  const added = diseases.filter((d) => d.timingChange === 'added');

  const tabs: { id: Tab; label: string; n?: number }[] = [
    { id: 'summary', label: 'Summary' },
    { id: 'new', label: 'New', n: groups.new.length },
    { id: 'changed', label: 'Changed', n: groups.changed.length },
  ];

  return (
    <div className="space-y-10">
      <section className="pt-4">
        <h1 className="h-display text-4xl font-semibold sm:text-6xl">What changed</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          Each disease that was in the {meta.previous} is compared with it sentence by sentence. Added text is green, reworded text shows the old and new words, and removed text is struck through.
        </p>
      </section>

      <section aria-labelledby="timing-changes" className="rounded-3xl bg-surface p-6 ring-1 ring-[var(--urgent)] sm:p-8">
        <h2 id="timing-changes" className="text-2xl font-semibold tracking-tight">Notification time changed</h2>
        {shorter.length > 0 && <TimingGroup title={`${shorter.length} now notified within 24 hours, not 7 days`} items={shorter} />}
        {longer.length > 0 && <TimingGroup title={`${longer.length} now notified within 7 days, not 24 hours`} items={longer} />}
        {added.length > 0 && (
          <TimingGroup title={`${added.length} now have a notification time that the 3rd edition did not state`} items={added} muted />
        )}
      </section>

      <div role="group" aria-label="Changes" className="inline-flex rounded-full bg-surface p-1 ring-1 ring-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`focus-ring min-h-11 rounded-full px-4 text-sm font-medium transition ${tab === t.id ? 'bg-ink text-bg' : 'text-ink-2 hover:text-ink'}`}
          >
            {t.label} {t.n !== undefined && <span className="opacity-60">{t.n}</span>}
          </button>
        ))}
      </div>

      {tab === 'summary' ? (
        <Summary newOnes={groups.new} />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {groups[tab].map((d) => {
            const c = d.compare.counts;
            return (
              <li key={d.id}>
                <a href={`#/disease/${d.id}`} className="focus-ring group flex items-center justify-between gap-4 py-4 hover:text-accent">
                  <span className="min-w-0">
                    <span className="block font-medium">{d.name}</span>
                    <span className="tabular mt-0.5 block text-sm text-ink-3">
                      {d.compare.status === 'new'
                        ? 'Not in the 3rd edition'
                        : <><span className="text-[var(--added)]">+{c.new}</span> added · <span className="text-[#0969da] dark:text-[#64b5ff]">~{c.edited}</span> reworded · <span className="text-[var(--removed)]">−{c.removed}</span> removed</>}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="hidden sm:inline-flex"><StatusPill status={d.compare.status} /></span>
                    <ArrowRight size={18} className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {content.removed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Diseases removed</h2>
          <ul className="space-y-2">
            {content.removed.map((r) => (
              <li key={r.name} className="hl-removed inline-block">{r.name}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
