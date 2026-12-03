import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { nav, parseDiseaseId, titleFor } from './lib/nav';
import { scrollMemory } from './lib/scroll';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Clock, FileImage, GitCompareArrows, Home as HomeIcon, Info, Search } from 'lucide-react';
import { loadContent, type Content } from './lib/content';
// Three.js is only needed for the welcome screen, so it loads on its own.
const Welcome = lazy(() => import('./components/Welcome'));
import Home from './pages/Home';
import DiseasePage from './pages/DiseasePage';
import Changes from './pages/Changes';
import Glossary from './pages/Glossary';
import Forms from './pages/Forms';
import Timing from './pages/Timing';
import About from './pages/About';
import SearchDialog from './components/SearchDialog';
import OfflineNotice from './components/OfflineNotice';
import HeaderActions from './components/HeaderActions';

type Route =
  | { name: 'home' }
  | { name: 'disease'; id: string }
  | { name: 'timing' }
  | { name: 'changes' }
  | { name: 'glossary' }
  | { name: 'forms' }
  | { name: 'about' };

function parse(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  if (h.startsWith('disease/')) return { name: 'disease', id: parseDiseaseId(h.slice(8)) };
  if (h === 'timing') return { name: 'timing' };
  if (h === 'changes') return { name: 'changes' };
  if (h === 'glossary') return { name: 'glossary' };
  if (h === 'forms') return { name: 'forms' };
  if (h === 'about') return { name: 'about' };
  return { name: 'home' };
}

const pageKey = (r: Route) => r.name + ('id' in r ? r.id : '');

// Each history step gets an id, so Back and Forward can return to the same place on the page.
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const stepId = () => (window.history.state as { step?: string } | null)?.step;
const tagStep = (step: string) => window.history.replaceState({ ...window.history.state, step }, '');
window.history.scrollRestoration = 'manual';
const firstStep = stepId() ?? newId();
tagStep(firstStep);
const visit = scrollMemory(firstStep, newId);
let pendingY: number | null = null; // applied once the new page is on screen

const scrollNow = () => {
  if (pendingY === null) return;
  window.scrollTo({ top: pendingY, behavior: 'instant' as ScrollBehavior });
  pendingY = null;
};

export function go(path: string) {
  window.location.hash = path;
}

export default function App() {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  const [entered, setEntered] = useState(false); // every visit starts at the welcome screen, shared links too
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    loadContent().then(setContent).catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    const onHash = (e: HashChangeEvent) => {
      const next = parse(window.location.hash);
      const step = visit(window.scrollY, stepId()); // the old page is still on screen here
      tagStep(step.id);
      pendingY = step.y;
      if (pageKey(next) === pageKey(parse(new URL(e.oldURL).hash))) scrollNow(); // same page: nothing new will mount
      nav.moves++;
      setRoute(next);
      if (next.name !== 'home') setEntered(true); // browser Back from the welcome screen
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const disease = route.name === 'disease' ? content?.diseases.find((d) => d.id === route.id)?.name : undefined;
    if (route.name === 'disease' && !content) return;
    document.title = titleFor(entered ? route.name : 'home', disease);
  }, [route, content, entered]);

  // When the new page appears: set the scroll position, then move keyboard and screen reader focus to it.
  const focusPage = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    scrollNow();
    if (nav.moves > 0) el.focus({ preventScroll: true });
  }, []);

  // On phones the menu scrolls sideways, so bring the current page's item into view.
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = mobileNav.current;
    const item = bar?.querySelector<HTMLElement>('[aria-current]');
    if (bar && item) bar.scrollLeft = item.offsetLeft - bar.offsetLeft - (bar.clientWidth - item.offsetWidth) / 2;
  }, [route, content, entered]);

  useEffect(() => {
    if (!entered) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered]);

  if (!entered) {
    return (
      <Suspense fallback={<div className="min-h-dvh bg-black" />}>
        <Welcome onEnter={() => setEntered(true)} />
      </Suspense>
    );
  }

  if (error)
    return (
      <div role="alert" className="grid min-h-dvh place-items-center p-8 text-center">
        <div>
          <p className="text-lg font-medium">The guide content did not load.</p>
          <p className="mt-2 text-ink-3">Check your connection, then reload the page.</p>
          <button onClick={() => window.location.reload()} className="focus-ring mt-6 min-h-11 rounded-full bg-accent-fill px-5 text-sm font-medium text-white">
            Reload
          </button>
          <p className="mt-4 font-mono text-xs text-ink-3">{error}</p>
        </div>
      </div>
    );
  if (!content) return <div className="grid min-h-dvh place-items-center text-ink-3">Loading…</div>;

  const navItems = [
    { to: '#/', label: 'Home', icon: HomeIcon, active: route.name === 'home' || route.name === 'disease' },
    { to: '#/timing', label: 'When to notify', icon: Clock, active: route.name === 'timing' },
    { to: '#/changes', label: 'What changed', icon: GitCompareArrows, active: route.name === 'changes' },
    { to: '#/glossary', label: 'Glossary', icon: BookOpen, active: route.name === 'glossary' },
    { to: '#/forms', label: 'Forms', icon: FileImage, active: route.name === 'forms' },
    { to: '#/about', label: 'About', icon: Info, active: route.name === 'about' },
  ];

  return (
    <div className="min-h-dvh">
      {/* Sticky only when there is room: with very large text on a phone it would cover a third of the screen. */}
      <header className="glass relative top-0 z-40 border-b border-line min-[20em]:sticky">
        {/* Phone: title and buttons, tabs below. Tablet: Search sits level with the tabs. Desktop: one row. */}
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-3 px-4 pb-2 pt-3 sm:px-6 lg:grid-cols-[auto_1fr_auto_auto] lg:py-3">
          <a
            href="#/"
            title="Back to the welcome screen"
            onClick={(e) => {
              e.preventDefault();
              window.location.hash = '#/';
              setEntered(false);
            }}
            className="focus-ring inline-flex min-h-11 min-w-0 flex-wrap items-center gap-x-1 text-sm font-semibold tracking-tight">
            Case Definitions <span className="text-ink-3 font-normal">4th Ed. 2026</span>
          </a>
          <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label="Main">
            {navItems.map((n) => (
              <a
                key={n.to}
                href={n.to}
                aria-current={n.active ? 'page' : undefined}
                className={`focus-ring relative inline-flex min-h-11 items-center rounded-full px-3.5 text-sm transition-colors ${
                  n.active ? 'text-ink' : 'text-ink-3 hover:text-ink'
                }`}
              >
                {n.active && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                )}
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:col-span-2 sm:justify-self-end lg:col-span-1">
            <HeaderActions />
          </div>
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="focus-ring flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-ink-3 transition hover:text-ink sm:col-start-3 sm:row-start-2 sm:justify-self-end lg:col-start-4 lg:row-start-1"
          >
            <Search size={15} aria-hidden />
            <span className="max-sm:hidden lg:max-xl:hidden">Search</span>
            <kbd className="hidden rounded bg-bg px-1.5 text-xs xl:inline">{/Mac|iP/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <nav ref={mobileNav} className="col-span-3 -mx-4 flex min-w-0 gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:-mx-1 sm:px-1 lg:hidden" aria-label="Main mobile">
            {navItems.map((n) => (
              <a key={n.to} href={n.to} aria-current={n.active ? 'page' : undefined} className={`focus-ring inline-flex min-h-11 shrink-0 items-center rounded-full px-3.5 text-sm ${n.active ? 'bg-ink text-bg' : 'text-ink-2'}`}>
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          ref={focusPage}
          tabIndex={-1}
          key={pageKey(route)}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-6xl px-4 pb-24 pt-8 outline-none sm:px-6"
        >
          {route.name === 'home' && <Home content={content} />}
          {route.name === 'disease' && <DiseasePage content={content} id={route.id} />}
          {route.name === 'timing' && <Timing content={content} />}
          {route.name === 'changes' && <Changes content={content} />}
          {route.name === 'glossary' && <Glossary content={content} />}
          {route.name === 'forms' && <Forms content={content} />}
          {route.name === 'about' && <About />}
        </motion.main>
      </AnimatePresence>

      <footer className="mx-auto max-w-6xl border-t border-line px-4 py-8 text-xs leading-relaxed text-ink-3 sm:px-6">
        <p>
          Source: {content.meta.title}, {content.meta.edition}. Copyright Ministry of Health Malaysia, with acknowledgement to the
          Director of Disease Control Division. The text here was extracted automatically from the PDF. The PDF is the official
          version; check it before acting on anything shown here.
        </p>
      </footer>

      <OfflineNotice />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} content={content} />
    </div>
  );
}
