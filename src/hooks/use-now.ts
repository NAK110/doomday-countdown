import { useSyncExternalStore } from 'react';

// * Wakes just after each second boundary, which keeps the ticking sound evenly spaced
function subscribe(onSecond: () => void) {
  let timer: number;
  const wait = () => {
    timer = window.setTimeout(
      () => {
        onSecond();
        wait();
      },
      1000 - (Date.now() % 1000) + 5
    );
  };
  wait();
  return () => window.clearTimeout(timer);
}

/** Epoch seconds, or null while rendering on the server. */
export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null
  );
}
