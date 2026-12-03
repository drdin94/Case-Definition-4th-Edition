import { Clock } from 'lucide-react';
import type { Compare, TimingKey } from '../lib/content';
import { notifyTone, statusLabel, TIMING_LABEL } from '../lib/content';

// Timing is the one signal clinicians scan for, so it gets its own strong colour per urgency.
const timingStyle: Record<TimingKey, string> = {
  immediate: 'bg-[var(--urgent)] text-white',
  '24h': 'bg-[var(--urgent)] text-white',
  '7d': 'bg-[var(--soon)] text-[var(--on-soon)]',
  other: 'bg-bg text-ink-2 ring-1 ring-line',
};

export function TimingBadge({ timing, size = 'sm' }: { timing: TimingKey; size?: 'sm' | 'lg' }) {
  const s = size === 'lg' ? 'gap-2 px-4 py-1.5 text-lg' : 'gap-1 px-2.5 py-0.5 text-xs';
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full font-semibold ${s} ${timingStyle[timing]}`}>
      <Clock size={size === 'lg' ? 18 : 12} aria-hidden /> {TIMING_LABEL[timing]}
    </span>
  );
}

const statusStyle: Record<Compare['status'], string> = {
  new: 'bg-[#dafbe1] text-[#1a7f37] dark:bg-[rgba(63,185,80,0.15)] dark:text-[#3fb950]',
  unchanged: 'bg-bg text-ink-3',
  minor: 'bg-[#ddf4ff] text-[#0969da] dark:bg-[rgba(41,151,255,0.15)] dark:text-[#64b5ff]',
  revised: 'bg-[#fff8c5] text-[#9a6700] dark:bg-[rgba(227,179,65,0.15)] dark:text-[#e3b341]',
};

export function StatusPill({ status }: { status: Compare['status'] }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle[status]}`}>
      {statusLabel(status)}
    </span>
  );
}

const toneStyle: Record<string, string> = {
  mandatory: 'bg-[#ffebe9] text-[#cf222e] dark:bg-[rgba(255,123,114,0.15)] dark:text-[#ff7b72]',
  event: 'bg-[#fff8c5] text-[#9a6700] dark:bg-[rgba(227,179,65,0.15)] dark:text-[#e3b341]',
  lab: 'bg-[#ddf4ff] text-[#0969da] dark:bg-[rgba(41,151,255,0.15)] dark:text-[#64b5ff]',
  admin: 'bg-bg text-ink-2',
};

export function NotifyChip({ type, within }: { type: string; within: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${toneStyle[notifyTone(type)]}`}>
      {type.replace(/\s*\(.*\)/, '')} · {within.replace(/\s*\(.*\)/, '')}
    </span>
  );
}

export type Seg = { k: 'eq' | 'ins' | 'del'; t: string };

export function Segments({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) =>
        s.k === 'eq' ? (
          <span key={i}>{s.t} </span>
        ) : s.k === 'ins' ? (
          <span key={i} className="hl-added">{s.t}</span>
        ) : (
          <span key={i} className="hl-removed">{s.t}</span>
        ),
      )}
    </>
  );
}
