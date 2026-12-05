"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./growing-life-card.module.css";

export default function GrowingLifeCard({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = frameRef.current;
    const surface = surfaceRef.current;
    const probe = viewportRef.current;
    if (!element || !surface || !probe) return;

    const mobile = window.matchMedia("(max-width: 767px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};
    const configure = () => {
      stop();
      surface.style.removeProperty("transform");
      surface.style.removeProperty("--life-radius");
      delete element.dataset.growing;
      if (!mobile.matches || reducedMotion.matches) return;

      let frame = 0;
      let previousTime = 0;
      let start = 0;
      let end = 1;
      let insetScale = 1;
      let current = 0;
      let geometry = "";

      const progress = () => {
        const value = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        return value * value * (3 - 2 * value);
      };
      const paint = () => {
        surface.style.setProperty("--life-radius", `${24 * (1 - current)}px`);
        surface.style.transform = `scale(${insetScale + (1 - insetScale) * current})`;
      };
      const tick = (now: number) => {
        const target = progress();
        const elapsed = previousTime ? Math.min(64, now - previousTime) : 1000 / 60;
        previousTime = now;
        current += (target - current) * (1 - Math.exp(-elapsed / 80));
        if (Math.abs(target - current) < 0.0001) {
          current = target;
          frame = 0;
          previousTime = 0;
        } else {
          frame = requestAnimationFrame(tick);
        }
        paint();
      };
      const followScroll = () => {
        if (!frame && Math.abs(progress() - current) >= 0.0001) frame = requestAnimationFrame(tick);
      };
      const measure = () => {
        const rect = element.getBoundingClientRect();
        const viewport = probe.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const nextGeometry = [top, rect.width, viewport.height, viewport.width].join(":");
        if (geometry === nextGeometry) return;
        geometry = nextGeometry;
        start = Math.max(0, top - viewport.height * 0.7);
        end = Math.max(start + 1, top - 48);
        insetScale = Math.max(0, (rect.width - 2 * viewport.width) / Math.max(1, rect.width));
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        current = progress();
        paint();
      };
      const restore = () => { geometry = ""; measure(); };

      // Stable geometry and transform-only frames follow the homepage's 80ms smoothing.
      element.dataset.growing = "true";
      const observer = new ResizeObserver(measure);
      observer.observe(element.closest("main") ?? element);
      observer.observe(element);
      observer.observe(probe);
      window.addEventListener("scroll", followScroll, { passive: true });
      window.addEventListener("pageshow", restore);
      measure();
      stop = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("scroll", followScroll);
        window.removeEventListener("pageshow", restore);
      };
    };

    configure();
    mobile.addEventListener("change", configure);
    reducedMotion.addEventListener("change", configure);
    return () => {
      stop();
      mobile.removeEventListener("change", configure);
      reducedMotion.removeEventListener("change", configure);
    };
  }, []);

  return (
    <div ref={frameRef} className={styles.frame}>
      <span ref={viewportRef} className={styles.viewport} aria-hidden="true" />
      <div ref={surfaceRef} className={styles.surface}>{children}</div>
    </div>
  );
}
