export type Block = { t: 'h' | 'p' | 'li'; n?: string; x: string };

export type CompareItem =
  | { k: 'same'; t: string }
  | { k: 'new'; t: string }
  | { k: 'edited'; segments: { k: 'eq' | 'ins' | 'del'; t: string }[] };

export type CompareBlock = { type: 'h' | 'p' | 'li'; n: string; items: CompareItem[] | { k: 'heading'; t: string }[] };

export type Compare = {
  status: 'unchanged' | 'minor' | 'revised' | 'new';
  counts: { same: number; edited: number; new: number; removed: number };
  blocks: CompareBlock[];
  removed: { k: 'removed'; t: string }[];
};

export type Disease = {
  id: string;
  name: string;
  icd: string;
  pdfPages: [number, number];
  blocks: Block[];
  notify: { type: string; within: string; labRequired: boolean; row: number } | null;
  // Who is notified (hand-checked, build/extract/notify_who.json) and the 4th edition sentences that say so.
  who: string;
  whoQuote: string;
  // Notification time in the 3rd edition, from its text. within is null when the 3rd edition gives no time.
  prevNotify: { within: string | null; quote: string; note: string } | null;
  // Tables the text extraction cannot read, shown as PDF images. The image follows the block containing `after`.
  figures: { file: string; pdfPage: number; caption: string; after: string; width: number; height: number }[];
  timingChange: 'shortened' | 'lengthened' | 'added' | null;
  compare: Compare;
};

export type Glossary = { abbr: string; meaning: string };

export type Content = {
  meta: {
    title: string;
    edition: string;
    previous: string;
    source: string;
    diseaseCount: number;
    removedCount: number;
    newCount: number;
    changedCount: number;
    unchangedCount: number;
    timingShortenedCount: number;
    timingLengthenedCount: number;
    timingAddedCount: number;
  };
  diseases: Disease[];
  removed: { name: string }[];
  glossary: Glossary[];
  forms: { file: string; pdf: string; pdfPage: number; width: number; height: number }[];
};

let cache: Promise<Content> | null = null;

export function loadContent(): Promise<Content> {
  if (!cache) {
    cache = fetch(`${import.meta.env.BASE_URL}data/content.json`).then((r) => {
      if (!r.ok) throw new Error('Could not load content');
      return r.json() as Promise<Content>;
    });
  }
  return cache;
}

export function statusLabel(s: Compare['status']) {
  return { unchanged: 'Unchanged', minor: 'Minor edits', revised: 'Revised', new: 'New in the 4th edition' }[s];
}

export type TimingKey = 'immediate' | '24h' | '7d' | 'other';

export const TIMING_ORDER: TimingKey[] = ['immediate', '24h', '7d', 'other'];

export const TIMING_LABEL: Record<TimingKey, string> = {
  immediate: 'Immediately',
  '24h': 'Within 24 hours',
  '7d': 'Within 7 days',
  other: 'Not stated (NA)',
};

// Groups the surveillance table's "notification duration" into the buckets clinicians act on.
export function timingOf(d: Disease): TimingKey {
  const w = d.notify?.within.toLowerCase() ?? '';
  if (w.startsWith('immediately')) return 'immediate';
  if (w.startsWith('24')) return '24h';
  if (w.startsWith('7')) return '7d';
  return 'other';
}

// The qualifier in brackets, e.g. "for cluster", which changes what must be notified.
export function timingNote(d: Disease) {
  return d.notify?.within.match(/\(([^)]+)\)/)?.[1] ?? '';
}

export function notifyTone(type: string) {
  if (type.startsWith('Mandatory')) return 'mandatory';
  if (type.startsWith('Event')) return 'event';
  if (type.startsWith('Laboratory') || type.startsWith('Life')) return 'lab';
  return 'admin';
}
