import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'motion/react';
import Optional from './Optional';

// Three.js is large, so it arrives after the title and button.
const Background = lazy(() => import('./Particles'));

export default function Welcome({ onEnter }: { onEnter: () => void }) {
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!titleRef.current || reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-word',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.2 },
      );
      gsap.fromTo('.hero-sub', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.9, ease: 'power3.out' });
    }, titleRef);
    return () => ctx.revert();
  }, []);

  const words = ['Case', 'Definitions', 'for', 'Infectious', 'Diseases'];

  return (
    <div className="relative min-h-dvh overflow-hidden bg-black text-white">
      <div className="absolute inset-0 opacity-90">
        <Optional>
          <Suspense fallback={null}>
            <Background />
          </Suspense>
        </Optional>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black" />

      <div ref={titleRef} className="relative z-10 flex min-h-dvh flex-col items-center justify-end px-6 pb-16 pt-24 text-center sm:pb-24">
        <h1 className="h-display max-w-4xl text-5xl font-semibold leading-[1.02] sm:text-7xl md:text-8xl">
          {words.map((w) => (
            <span key={w} className="inline-block overflow-hidden align-bottom pb-1 pr-[0.12em]">
              <span className="hero-word inline-block">{w}</span>
            </span>
          ))}
        </h1>

        <p className="hero-sub mt-6 max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">
          Ministry of Health Malaysia, 4th Edition 2026. Look up a disease, check how fast to notify it, and see what changed since the 3rd edition.
        </p>

        <motion.button
          onClick={onEnter}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="focus-ring mt-10 min-h-12 rounded-full bg-[#0071e3] px-8 py-3.5 text-base font-medium text-white shadow-lg shadow-blue-500/30 transition-colors hover:bg-[#0066cc]"
        >
          Explore the guide
        </motion.button>
      </div>
    </div>
  );
}
