import { useRef } from 'react';

// Our dialogs are opened by state, without a Radix Trigger, so Radix has nowhere to return focus to.
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => { opener.current = document.activeElement as HTMLElement | null; },
    onCloseAutoFocus: (e: Event) => { e.preventDefault(); opener.current?.focus({ preventScroll: true }); },
  };
}
