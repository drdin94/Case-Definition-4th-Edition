export type Theme = 'auto' | 'light' | 'dark';

export const THEME_LABEL: Record<Theme, string> = { auto: 'Auto', light: 'Light', dark: 'Dark' };

export const nextTheme = (t: Theme): Theme => (t === 'auto' ? 'light' : t === 'light' ? 'dark' : 'auto');

// Storage can be blocked (private browsing), so the choice then lasts only for this visit.
export const savedTheme = {
  get(): Theme {
    try {
      const t = localStorage.getItem('theme');
      return t === 'light' || t === 'dark' ? t : 'auto';
    } catch {
      return 'auto';
    }
  },
  set(t: Theme) {
    try {
      localStorage.setItem('theme', t);
    } catch {
      /* not saved */
    }
  },
};

// index.css follows data-theme; without it the device setting decides.
export function applyTheme(t: Theme) {
  const root = document.documentElement;
  if (t === 'auto') delete root.dataset.theme;
  else root.dataset.theme = t;
  // Colour of the browser and installed-app title bar.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    const own = m.media.includes('dark') ? '#000000' : '#f5f5f7';
    m.content = t === 'auto' ? own : t === 'dark' ? '#000000' : '#f5f5f7';
  });
}
