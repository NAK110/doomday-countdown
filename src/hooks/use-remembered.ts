import { useSyncExternalStore } from 'react';

const KEY = 'doomsday:countdown';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

// ! Storage throws when the browser blocks site data; the page must still run
function read() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function remember(query: string) {
  try {
    window.localStorage.setItem(KEY, query);
  } catch {
    return;
  }
  listeners.forEach(listener => listener());
}

export function useRemembered() {
  return useSyncExternalStore(subscribe, read, () => null);
}
