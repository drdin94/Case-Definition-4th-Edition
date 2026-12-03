import { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import type { Content } from '../lib/content';
import { useReturnFocus } from '../lib/useReturnFocus';

type Hit = { kind: 'disease' | 'text' | 'glossary'; title: string; sub: string; href: string };

export default function SearchDialog({ open, onOpenChange, content }: { open: boolean; onOpenChange: (v: boolean) => void; content: Content }) {
  const [q, setQ] = useState('');
  const returnFocus = useReturnFocus();

  useEffect(() => { if (!open) setQ(''); }, [open]);

  const hits = useMemo<Hit[]>(() => {
    const n = q.trim().toLowerCase();
    if (n.length < 2) return [];
    const out: Hit[] = [];
    for (const d of content.diseases) {
      if (d.name.toLowerCase().includes(n) || d.icd.toLowerCase().includes(n)) {
        out.push({ kind: 'disease', title: d.name, sub: `ICD-11 ${d.icd}`, href: `#/disease/${d.id}` });
      }
    }
    for (const g of content.glossary) {
      if (g.abbr.toLowerCase() === n || g.meaning.toLowerCase().includes(n)) {
        out.push({ kind: 'glossary', title: g.abbr, sub: g.meaning, href: '#/glossary' });
      }
    }
    const named = new Set(out.filter((h) => h.kind === 'disease').map((h) => h.href));
    for (const d of content.diseases) {
      if (named.has(`#/disease/${d.id}`)) continue;
      for (const b of d.blocks) {
        const i = b.x.toLowerCase().indexOf(n);
        if (i >= 0 && out.filter((h) => h.kind === 'text').length < 40) {
          const start = Math.max(0, i - 60);
          const end = i + 90;
          out.push({ kind: 'text', title: d.name, sub: (start > 0 ? '…' : '') + b.x.slice(start, end) + (end < b.x.length ? '…' : ''), href: `#/disease/${d.id}` });
          break;
        }
      }
    }
    return out.slice(0, 60);
  }, [q, content]);

  const go = (href: string) => {
    window.location.hash = href;
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm data-[state=open]:animate-[fade_0.2s_ease-out]" />
        <Dialog.Content {...returnFocus} aria-describedby={undefined} className="fixed left-1/2 top-[10dvh] z-50 flex max-h-[80dvh] w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-line">
          <Dialog.Title className="sr-only">Search the guide</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <Search size={18} className="text-ink-3" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) go(hits[0].href); }}
              placeholder="Disease, symptom or abbreviation"
              aria-label="Search the guide"
              className="w-full bg-transparent text-lg outline-none placeholder:text-ink-3"
            />
          </div>
          <div className="overflow-y-auto p-2">
            <p aria-live="polite" className="sr-only">{q.trim().length >= 2 ? `${hits.length} results` : ''}</p>
            {q.trim().length < 2 && <p className="px-4 py-10 text-center text-sm text-ink-3">Type at least two letters. Try "rash", "AFP" or "1D2".</p>}
            {q.trim().length >= 2 && hits.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-ink-3">Nothing matches "{q.trim()}". Check the spelling or try a shorter word.</p>
            )}
            <ul>
              {hits.map((h, i) => (
                <li key={i}>
                  <button onClick={() => go(h.href)} className="focus-ring flex w-full flex-col rounded-2xl px-4 py-3 text-left transition hover:bg-bg">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {h.title}
                      <span className="rounded-full bg-bg px-2 py-0.5 text-xs text-ink-3">
                        {h.kind === 'disease' ? 'Disease' : h.kind === 'glossary' ? 'Glossary' : 'In text'}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-ink-3">{h.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
