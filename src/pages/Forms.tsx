import { useState } from 'react';
import { motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Download, X, ZoomIn } from 'lucide-react';
import type { Content } from '../lib/content';
import { useReturnFocus } from '../lib/useReturnFocus';

export default function Forms({ content }: { content: Content }) {
  const [zoomed, setZoomed] = useState<number | null>(null);
  const returnFocus = useReturnFocus();
  const titles = ['Appendix 1: Notification form for notifiable diseases', 'Appendix 2: Notification form for SARS case'];
  const src = (file: string) => `${import.meta.env.BASE_URL}${file}`;
  const open = zoomed !== null ? content.forms[zoomed] : undefined;

  return (
    <div className="space-y-8">
      <section className="pt-4">
        <h1 className="h-display text-4xl font-semibold sm:text-5xl">Notification forms</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-2">
          These are images of the forms in the official PDF (4th edition, PDF pages 129 and 130). Tap a form to see it full size, or download the form alone as a PDF for printing.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {content.forms.map((f, i) => (
          <motion.figure
            key={f.file}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-line"
          >
            <button
              onClick={() => setZoomed(i)}
              className="focus-ring group relative block w-full overflow-hidden rounded-2xl bg-white"
              aria-label={`View full size: ${titles[i] ?? f.file}`}
            >
              <img src={src(f.file)} alt="" width={f.width} height={f.height} className="h-auto w-full" loading="lazy" />
              <span className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white">
                <ZoomIn size={16} aria-hidden />
              </span>
            </button>
            <figcaption className="px-2 pb-1 pt-4">
              <p className="text-sm font-medium">{titles[i] ?? f.file}</p>
              <a href={src(f.pdf)} download aria-label={`Download PDF: ${titles[i] ?? f.file}`} className="focus-ring mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-fill px-5 text-sm font-medium text-white transition hover:brightness-90">
                <Download size={16} aria-hidden /> Download PDF
              </a>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      {/* Radix handles focus trapping, Escape and scroll lock; useReturnFocus sends focus back to the thumbnail. */}
      <Dialog.Root open={open !== undefined} onOpenChange={(v) => !v && setZoomed(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85" />
          <Dialog.Content {...returnFocus} aria-describedby={undefined} className="fixed inset-0 z-50 overflow-auto p-4 outline-none" onClick={() => setZoomed(null)}>
            <Dialog.Title className="sr-only">{zoomed !== null ? titles[zoomed] : 'Notification form'}</Dialog.Title>
            {open && (
              <img src={src(open.file)} alt={titles[zoomed!] ?? 'Notification form'} width={open.width} height={open.height} className="mx-auto h-auto w-full max-w-4xl rounded-xl bg-white" />
            )}
            <Dialog.Close className="focus-ring fixed right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white" aria-label="Close">
              <X size={20} aria-hidden />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
