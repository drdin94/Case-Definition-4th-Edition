type InstallPrompt = Event & { prompt(): Promise<unknown> };

let deferred: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();

// Chrome and Edge offer installation once, often before React has started, so listen from the first line.
export function watchInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPrompt;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    listeners.forEach((l) => l());
  });
}

export const subscribeInstalled = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

// True when running as the installed app, or just installed from this page.
export const isInstalled = () =>
  installed || window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

// False when the browser gives no install prompt (iPhone, Firefox), so the caller shows the steps instead.
export async function promptInstall() {
  const e = deferred;
  if (!e) return false;
  deferred = null;
  await e.prompt();
  return true;
}
