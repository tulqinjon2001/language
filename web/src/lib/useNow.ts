import { useSyncExternalStore } from "react";

// Joriy vaqt: har daqiqada yangilanadi (kun almashganda streak/takrorlashlar to'g'ri hisoblanadi)
let current = typeof window === "undefined" ? 0 : Date.now();

function subscribe(cb: () => void) {
  current = Date.now();
  const t = setInterval(() => {
    current = Date.now();
    cb();
  }, 60_000);
  return () => clearInterval(t);
}

export function useNow(): number {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => 0,
  );
}
