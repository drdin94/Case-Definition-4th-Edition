import { Fragment, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Home as HomeIcon, Clock } from 'lucide-react';
import type { Block, Content, Disease } from '../lib/content';
import { TIMING_LABEL, timingNote, timingOf } from '../lib/content';
import { StatusPill, Segments } from '../components/ui';
import { headingLevel, toSections } from '../lib/sections';
import { nav } from '../lib/nav';

// The first thing a clinician needs: how fast to notify. Coloured by urgency, large enough to find at a glance.
function NotifyPanel({ d }: { d: Disease }) {
  const t = timingOf(d);
  const note = timingNote(d);
  const tone =
    t === '7d' ? 'bg-[var(--soon)] text-[var(--on-soon)]' : t === 'other' ? 'bg-surface text-ink ring-1 ring-line' : 'bg-[var(--urgent)] text-white';
  return (
    <section aria-label="When to notify" className={`rounded-3xl p-6 sm:p-8 ${tone}`}>
      <p className="flex items-center gap-2 text-sm font-medium opacity-90">
        <Clock size={16} aria-hidden /> When to notify
      </p>
      <p className="h-display mt-2 text-4xl font-semibold sm:text-5xl">{d.notify ? TIMING_LABEL[t] : 'Not in the surveillance table'}</p>
      <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-3">
        {[
          ['Notify', d.who],
          ['Notification type', d.notify?.type ?? 'Not in the surveillance table'],
          ['Lab confirmation', !d.notify ? 'Not in the surveillance table' : d.notify.labRequired ? 'Required' : 'Not required'],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface px-4 py-3 text-ink">
            <dt className="text-sm text-ink-3">{label}</dt>
            <dd className="mt-0.5 text-[17px] font-semibold leading-snug">{value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-3 text-[15px] font-medium">Applies {note.replace(/^for /, 'to a ')}.</p>}
      {d.whoQuote && <p className="mt-4 text-[15px] leading-relaxed">{d.whoQuote}</p>}
    </section>
  );
}

export default function DiseasePage({ content, id }: { content: Content; id: string }) {
  const idx = content.diseases.findIndex((d) => d.id === id);
  const [mode, setMode] = useState<'read' | 'compare'>('read');
  const current = idx >= 0 ? content.diseases[idx] : undefined;
  const keyPoints = useMemo(() => (current ? buildKeyPoints(current) : []), [current]);

  if (idx < 0) {
    return (
      <div className="py-24 text-center">
        <p className="text-ink-3">That disease could not be found.</p>
        <a href="#/" className="focus-ring mt-4 inline-flex min-h-11 items-center text-accent">Back to the index</a>
      </div>
    );
  }
  const d = content.diseases[idx];
  const prev = content.diseases[idx - 1];
  const next = content.diseases[idx + 1];

  return (
    <motion.article key={d.id} initial={false} className="space-y-8">
      <nav className="flex items-center justify-between gap-2 text-sm" aria-label="Disease navigation">
        <div className="flex items-center gap-1">
          <button onClick={() => (nav.moves > 0 ? window.history.back() : (window.location.hash = '#/'))} className="focus-ring inline-flex items-center gap-1.5 min-h-11 min-w-11 justify-center rounded-full px-3 text-ink-2 transition hover:bg-surface" aria-label="Back">
            <ArrowLeft size={16} aria-hidden /> <span className="hidden sm:inline">Back</span>
          </button>
          <a href="#/" className="focus-ring inline-flex items-center gap-1.5 min-h-11 min-w-11 justify-center rounded-full px-3 text-ink-2 transition hover:bg-surface" aria-label="Home">
            <HomeIcon size={16} aria-hidden /> <span className="hidden sm:inline">Home</span>
          </a>
        </div>
        <div className="flex items-center gap-1">
          {prev ? (
            <a href={`#/disease/${prev.id}`} className="focus-ring inline-flex items-center gap-1 min-h-11 min-w-11 justify-center rounded-full px-3 text-ink-2 transition hover:bg-surface" title={prev.name} aria-label={`Previous: ${prev.name}`}>
              <ChevronLeft size={16} aria-hidden /> <span className="hidden sm:inline">Previous</span>
            </a>
          ) : null}
          {next ? (
            <a href={`#/disease/${next.id}`} className="focus-ring inline-flex items-center gap-1 min-h-11 min-w-11 justify-center rounded-full px-3 text-ink-2 transition hover:bg-surface" title={next.name} aria-label={`Next: ${next.name}`}>
              <span className="hidden sm:inline">Next</span> <ChevronRight size={16} aria-hidden />
            </a>
          ) : null}
        </div>
      </nav>

      <header className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={d.compare.status} />
          <span className="tabular font-mono text-xs text-ink-3">ICD-11 {d.icd}</span>
        </div>
        <h1 className="h-display mt-4 text-4xl font-semibold sm:text-6xl">{d.name}</h1>
        <p className="mt-3 text-sm text-ink-3">
          Source: 4th Edition 2026, PDF pages {d.pdfPages[0]} to {d.pdfPages[1]}
        </p>
      </header>

      <NotifyPanel d={d} />

      <section aria-label="Key points" className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {keyPoints.map((kp) => (
          <div key={kp.title} className="flex gap-4">
            <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${kp.tone === 'alert' ? 'bg-[var(--warn)]' : 'bg-ink-3'}`} aria-hidden />
            <div>
              <h2 className="text-sm font-medium text-ink-3">{kp.title}</h2>
              <p className="mt-1 text-[17px] leading-relaxed text-ink">{kp.body}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="View mode" className="inline-flex rounded-full bg-surface p-1 ring-1 ring-line">
          {(['read', 'compare'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className="focus-ring relative min-h-11 rounded-full px-4 text-sm font-medium"
            >
              {mode === m && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className={`relative ${mode === m ? 'text-bg' : 'text-ink-2'}`}>{m === 'read' ? 'Read' : 'Compare with 3rd edition'}</span>
            </button>
          ))}
        </div>
        {mode === 'compare' && (
          <p className="flex items-center gap-2 text-xs text-ink-3">
            <span className="hl-added">Added</span> <span className="hl-removed">Removed</span> Reworded sentences show both.
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={mode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.08 } }}
          transition={{ duration: 0.25 }}
          className={mode === 'compare' ? '-mx-4 bg-surface px-5 py-7 sm:mx-0 sm:rounded-3xl sm:p-10 sm:ring-1 sm:ring-line' : ''}
        >
          {mode === 'read' ? <ReadView d={d} /> : <CompareView d={d} />}
        </motion.section>
      </AnimatePresence>

      <footer className="flex flex-col items-stretch justify-between gap-3 border-t border-line pt-6 sm:flex-row">
        {prev ? (
          <a href={`#/disease/${prev.id}`} className="focus-ring group flex flex-1 flex-col rounded-2xl p-4 ring-1 ring-line transition hover:bg-surface">
            <span className="text-xs text-ink-3">Previous</span>
            <span className="font-medium group-hover:text-accent">{prev.name}</span>
          </a>
        ) : <span className="flex-1" />}
        {next ? (
          <a href={`#/disease/${next.id}`} className="focus-ring group flex flex-1 flex-col items-end rounded-2xl p-4 ring-1 ring-line transition hover:bg-surface">
            <span className="text-xs text-ink-3">Next</span>
            <span className="font-medium group-hover:text-accent">{next.name}</span>
          </a>
        ) : <span className="flex-1" />}
      </footer>
    </motion.article>
  );
}

// Consecutive list items render as one list, so criteria read as a checklist instead of loose lines.
function groupBlocks(blocks: Block[]) {
  const out: ({ kind: 'block'; b: Block } | { kind: 'list'; items: Block[] })[] = [];
  for (const b of blocks) {
    const last = out[out.length - 1];
    if (b.t === 'li' && last?.kind === 'list') last.items.push(b);
    else if (b.t === 'li') out.push({ kind: 'list', items: [b] });
    else out.push({ kind: 'block', b });
  }
  return out;
}

// One box per chapter, with its sub-chapters (1.1, 1.2) separated by a rule and a numbered label.
function ReadView({ d }: { d: Disease }) {
  const figs = d.figures ?? [];
  return (
    <div className="space-y-6 text-[17px] leading-[1.75] text-ink-2">
      {toSections(d.blocks).map((s, si) => (
        <section key={si} className="-mx-4 overflow-hidden bg-surface sm:mx-0 sm:rounded-3xl sm:ring-1 sm:ring-line">
          {s.head && (
            <h2 className="flex items-center gap-3 border-b border-line bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))] px-5 py-4 text-xl font-semibold leading-snug tracking-tight text-ink sm:px-8 sm:text-2xl">
              <span className="tabular grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-base text-bg">{s.head.n}</span>
              {s.head.x}
            </h2>
          )}
          <div className="divide-y-2 divide-line">
            {s.subs.map((sub, ui) => (
              <div key={ui} className="px-5 py-6 sm:px-8 sm:py-7">
                {sub.head && (
                  <h3 className="mb-4 flex items-start gap-3 text-lg font-semibold leading-snug text-ink">
                    <span className="tabular shrink-0 rounded-lg bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] px-2.5 py-0.5 text-base">{sub.head.n}</span>
                    <span className="pt-0.5">{sub.head.x}</span>
                  </h3>
                )}
                <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">
                  {groupBlocks(sub.blocks).map((g, i) => (
                    <Fragment key={i}>
                      {renderGroup(g, i)}
                      {g.kind === 'block' && figs.filter((f) => g.b.x.includes(f.after)).map((f) => <Figure key={f.file} f={f} />)}
                    </Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {figs.filter((f) => !d.blocks.some((b) => (b.t === 'p' || (b.t === 'h' && headingLevel(b.n) === 3)) && b.x.includes(f.after))).map((f) => <Figure key={f.file} f={f} />)}
    </div>
  );
}

function Figure({ f }: { f: Disease['figures'][number] }) {
  return (
    <figure className="my-6 rounded-2xl bg-white p-3 ring-1 ring-line">
      <img src={`${import.meta.env.BASE_URL}${f.file}`} alt={f.caption} width={f.width} height={f.height} className="h-auto w-full" loading="lazy" />
      <figcaption className="px-1 pt-3 text-sm text-[#6e6e73]">
        {f.caption}. Image from the official PDF, page {f.pdfPage}.
      </figcaption>
    </figure>
  );
}

// Blocks inside a sub-chapter: lists, "i / ii" headings, notes and paragraphs.
function renderGroup(g: ReturnType<typeof groupBlocks>[number], i: number) {
  if (g.kind === 'list') {
    return (
      <ul key={i} className="my-4 space-y-2.5">
        {g.items.map((b, j) => (
          <li key={j} className={b.n ? 'relative pl-9' : 'relative pl-6 before:absolute before:left-1.5 before:top-[0.72em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent'}>
            {b.n && <span className="absolute left-0 font-semibold text-ink-3">{b.n}.</span>}
            {b.x}
          </li>
        ))}
      </ul>
    );
  }
  const b = g.b;
  if (b.t === 'h') {
    return (
      <h4 key={i} className="mb-2 mt-7 font-semibold text-ink">
        {b.n && <span className="mr-2 text-ink-3">{b.n}.</span>}{b.x}
      </h4>
    );
  }
  if (/^note\s*:/i.test(b.x)) {
    return (
      <p key={i} className="my-5 rounded-2xl bg-[var(--warn-bg)] px-5 py-4 text-[16px] text-ink">
        <strong className="font-semibold">Note:</strong>{b.x.replace(/^note\s*:/i, '')}
      </p>
    );
  }
  return <p key={i} className="my-4">{b.x}</p>;
}

function CompareView({ d }: { d: Disease }) {
  const c = d.compare;
  if (c.status === 'new') {
    return (
      <p className="text-ink-2">
        This disease is <span className="hl-added">new in the 4th edition</span>, so there is no earlier text to compare.
        Switch to <em>Read</em> to see it.
      </p>
    );
  }
  return (
    <div className="space-y-1">
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Count label="unchanged" n={c.counts.same} tone="text-ink-2" />
        <Count label="reworded" n={c.counts.edited} tone="text-[#0969da] dark:text-[#64b5ff]" />
        <Count label="added" n={c.counts.new} tone="text-[var(--added)]" />
        <Count label="removed" n={c.counts.removed} tone="text-[var(--removed)]" />
      </div>
      {c.blocks.map((b, bi) => {
        if (b.type === 'h') {
          const it = b.items[0] as { t: string };
          return <h3 key={bi} className="mb-2 mt-7 text-lg font-semibold">{it.t}</h3>;
        }
        return (
          <div key={bi} className={b.type === 'li' ? 'pl-5' : ''}>
            {(b.items as any[]).map((it, ii) => {
              const base = 'my-2 text-[16px] leading-relaxed';
              if (it.k === 'same') return <p key={ii} className={`${base} text-ink-2`}>{it.t}</p>;
              if (it.k === 'new') return <p key={ii} className={`${base}`}><span className="hl-added">{it.t}</span></p>;
              if (it.k === 'edited') return <p key={ii} className={`${base} text-ink-2`}><Segments segs={it.segments} /></p>;
              return null;
            })}
          </div>
        );
      })}
      {c.removed.length > 0 && (
        <div className="mt-10 rounded-2xl bg-bg p-5">
          <h3 className="mb-2 text-sm font-semibold text-[var(--removed)]">Removed from the 3rd edition</h3>
          {c.removed.map((r, i) => (
            <p key={i} className="my-2 text-[15px] leading-relaxed"><span className="hl-removed">{r.t}</span></p>
          ))}
        </div>
      )}
    </div>
  );
}

function Count({ label, n, tone }: { label: string; n: number; tone: string }) {
  return (
    <span className="rounded-full bg-bg px-3 py-1 ring-1 ring-line">
      <span className={`font-semibold tabular-nums ${tone}`}>{n}</span> <span className="text-ink-3">{label}</span>
    </span>
  );
}

// Key points below the notification panel: the code to record and what changed since the 3rd edition.
function buildKeyPoints(d: Disease) {
  const c = d.compare;
  const points: { title: string; body: string; tone?: 'alert' }[] = [
    { title: 'ICD-11 code', body: d.icd },
    {
      title: 'Compared with the 3rd edition',
      body:
        c.status === 'new'
          ? 'New in the 4th edition.'
          : c.status === 'unchanged'
            ? 'Same wording as the 3rd edition.'
            : `${c.counts.edited} ${c.counts.edited === 1 ? 'sentence' : 'sentences'} reworded, ${c.counts.new} added, ${c.counts.removed} removed.`,
      tone: c.status === 'revised' || c.status === 'new' ? 'alert' : undefined,
    },
  ];
  return points;
}
