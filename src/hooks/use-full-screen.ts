import { useEffect, useSyncExternalStore } from 'react';

function subscribe(listener: () => void) {
  document.addEventListener('fullscreenchange', listener);
  return () => document.removeEventListener('fullscreenchange', listener);
}

export function useFullScreen() {
  const active = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false
  );
  // ! iPhone Safari can't put a page in full screen, so the button is left out there
  const supported = useSyncExternalStore(
    subscribe,
    () => document.fullscreenEnabled,
    () => false
  );

  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let cancelled = false;

    // * The browser drops the lock whenever the tab is hidden, so ask again on return
    const hold = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (cancelled) void next.release();
        else lock = next;
      } catch {
        // ? Refused on low battery: full screen still works, the screen may sleep
      }
    };
    void hold();
    document.addEventListener('visibilitychange', hold);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', hold);
      void lock?.release();
    };
  }, [active]);

  const toggle = () =>
    active
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();

  return { active, supported, toggle };
}
