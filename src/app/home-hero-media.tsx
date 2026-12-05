"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

export default function HomeHeroMedia({ children }: { children: ReactNode }) {
  const media = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLSpanElement>(null);
  const leftEdge = useRef<HTMLSpanElement>(null);
  const rightEdge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = media.current;
    const probe = viewport.current;
    const left = leftEdge.current;
    const right = rightEdge.current;
    if (!element || !probe || !left || !right) return;

    const mobile = window.matchMedia("(max-width: 700px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};

    const configure = () => {
      stop();
      delete element.dataset.heroMotion;
      left.style.removeProperty("transform");
      right.style.removeProperty("transform");
      if (!mobile.matches || reducedMotion.matches) return;

      let frame = 0;
      let previousTime = 0;
      let start = 0;
      let end = 1;
      let gutter = 0;
      let current = 0;
      let geometry = "";

      const progress = () => {
        const value = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        return value * value * (3 - 2 * value);
      };
      const paint = () => {
        // Only two composited transforms change per frame; no layout or CSS timeline reset.
        const offset = gutter * current;
        left.style.transform = "translate3d(" + -offset + "px, 0, 0)";
        right.style.transform = "translate3d(" + offset + "px, 0, 0)";
      };
      const tick = (time: number) => {
        const target = progress();
        const elapsed = previousTime ? Math.min(64, time - previousTime) : 1000 / 60;
        previousTime = time;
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
        const viewportRect = probe.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const nextGeometry = [top, rect.width, viewportRect.height, viewportRect.width].join(":");
        if (nextGeometry === geometry) return;
        geometry = nextGeometry;
        // The small viewport does not change when Safari expands/collapses its toolbar.
        start = Math.max(0, top - viewportRect.height * 0.7);
        end = Math.max(start + 1, top - 48);
        gutter = viewportRect.width;
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        current = progress();
        paint();
      };
      const restore = () => {
        geometry = "";
        measure();
      };

      element.dataset.heroMotion = "smooth";
      const observer = new ResizeObserver(measure);
      observer.observe(element.closest("main") ?? element);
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
    <div ref={media} className={styles.heroMedia}>
      <span ref={viewport} className={styles.heroViewport} aria-hidden="true" />
      <span ref={leftEdge} className={styles.heroEdgeLeft} aria-hidden="true" />
      <span ref={rightEdge} className={styles.heroEdgeRight} aria-hidden="true" />
      {children}
    </div>
  );
}
