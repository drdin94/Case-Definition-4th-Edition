import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import './index.css';
import App from './App';
import { watchInstall } from './lib/install';
import { applyTheme, savedTheme } from './lib/theme';

watchInstall();
applyTheme(savedTheme.get());

// Offline copy and "install as app". Built site only: in development it would serve stale files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {}); // the site still works online without it
    // Installed app: ask the browser to keep the saved copy when the device runs low on space.
    if (window.matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Honour the OS "reduce motion" setting for Motion animations (CSS ones are handled in index.css). */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);
