import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

// Staff must know when they are reading a saved copy that may be missing corrections.
export default function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      {!online && <p className="rounded-full bg-ink px-4 py-2 text-center text-sm font-medium text-bg shadow-lg">Offline. You are reading the copy saved on this device.</p>}
    </div>
  );
}
