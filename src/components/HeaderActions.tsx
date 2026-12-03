import { useState, useSyncExternalStore } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Download, Monitor, Moon, Sun, X } from 'lucide-react';
import { isInstalled, promptInstall, subscribeInstalled } from '../lib/install';
import { applyTheme, nextTheme, savedTheme, THEME_LABEL } from '../lib/theme';
import { useReturnFocus } from '../lib/useReturnFocus';
import InstallSteps from './InstallSteps';

const button = 'focus-ring flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm transition';
const quiet = `${button} border border-line bg-surface text-ink-3 hover:text-ink`;

function InstallButton() {
  const installed = useSyncExternalStore(subscribeInstalled, isInstalled);
  const [help, setHelp] = useState(false);
  const returnFocus = useReturnFocus();
  if (installed) return null;
  return (
    <>
      <button onClick={async () => { if (!(await promptInstall())) setHelp(true); }} aria-label="Install app" className={`${button} bg-accent-fill font-medium text-white hover:brightness-90`}>
        <Download size={16} aria-hidden />
        <span className="max-[22.4em]:hidden lg:max-xl:hidden">Install</span>
      </button>
      <Dialog.Root open={help} onOpenChange={setHelp}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
          <Dialog.Content {...returnFocus} aria-describedby={undefined} className="fixed left-1/2 top-[10dvh] z-50 max-h-[80dvh] w-[min(520px,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-3xl bg-surface p-6 shadow-2xl ring-1 ring-line sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="text-2xl font-semibold tracking-tight">Install it as an app</Dialog.Title>
              <Dialog.Close aria-label="Close" className={quiet}><X size={18} aria-hidden /></Dialog.Close>
            </div>
            <InstallSteps />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState(savedTheme.get);
  const Icon = theme === 'auto' ? Monitor : theme === 'light' ? Sun : Moon;
  const next = nextTheme(theme);
  const label = `Theme: ${THEME_LABEL[theme]}. Change to ${THEME_LABEL[next]}`;
  return (
    <button onClick={() => { savedTheme.set(next); applyTheme(next); setTheme(next); }} aria-label={label} title={label} className={quiet}>
      <Icon size={16} aria-hidden />
      <span className="max-sm:hidden lg:max-xl:hidden">{THEME_LABEL[theme]}</span>
    </button>
  );
}

export default function HeaderActions() {
  return (
    <>
      <InstallButton />
      <ThemeButton />
    </>
  );
}
