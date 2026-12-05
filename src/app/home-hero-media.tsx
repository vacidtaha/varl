"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

export default function HomeHeroMedia({ children }: { children: ReactNode }) {
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = media.current;
    if (!element) return;

    const mobile = window.matchMedia("(max-width: 700px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};

    const configure = () => {
      stop();
      element.style.removeProperty("--hero-reveal");
      if (!mobile.matches || reducedMotion.matches) return;

      let frame = 0;
      let start = 0;
      let end = 1;

      const update = () => {
        frame = 0;
        const progress = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        const eased = progress * progress * (3 - 2 * progress);
        element.style.setProperty("--hero-reveal", eased.toFixed(4));
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      const measure = () => {
        const top = element.getBoundingClientRect().top + window.scrollY;
        start = Math.max(0, top - window.innerHeight * 0.7);
        end = Math.max(start + 1, top - 48);
        schedule();
      };

      // Reveal the edges without changing the image's size or document flow.
      const observer = new ResizeObserver(measure);
      observer.observe(element.closest("main") ?? element);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", measure);
      measure();

      stop = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", measure);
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

  return <div ref={media} className={styles.heroMedia}>{children}</div>;
}
