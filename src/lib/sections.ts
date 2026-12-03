import type { Block } from './content';

export type Sub = { head: Block | null; blocks: Block[] };
export type Section = { head: Block | null; subs: Sub[] };

export function headingLevel(n = '') {
  if (/^\d+$/.test(n)) return 1; // "1"  section
  if (/^\d+\.\d+/.test(n)) return 2; // "1.1" sub-chapter
  return 3; // "i", "ii" sub-item, or unnumbered
}

// Splits a disease's flat text into chapters (1, 2, 3) and their sub-chapters (1.1, 1.2).
// Text before the first heading of either kind is kept in an untitled section or sub-chapter.
export function toSections(blocks: Block[]): Section[] {
  const out: Section[] = [];
  for (const b of blocks) {
    const level = b.t === 'h' ? headingLevel(b.n) : 0;
    if (level === 1 || out.length === 0) out.push({ head: level === 1 ? b : null, subs: [] });
    if (level === 1) continue;
    const subs = out[out.length - 1].subs;
    if (level === 2 || subs.length === 0) subs.push({ head: level === 2 ? b : null, blocks: [] });
    if (level !== 2) subs[subs.length - 1].blocks.push(b);
  }
  return out;
}
