"use client";

import { useEffect, useSyncExternalStore } from "react";

const QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const snapshot = () => window.matchMedia(QUERY).matches;
const serverSnapshot = () => false;

export function useHumanCarouselMotion(
  enabled: boolean,
  delay: number,
  advance: () => void,
) {
  const allowed = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  useEffect(() => {
    if (!allowed || !enabled) return;
    let timer: number | undefined;
    const stop = () => {
      window.clearInterval(timer);
      timer = undefined;
    };
    const update = () => {
      stop();
      if (!document.hidden) timer = window.setInterval(advance, delay);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", update);
    };
  }, [allowed, enabled, delay, advance]);

  return allowed;
}
