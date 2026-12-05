"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hero başlığı: ekranda sabit durur, sayfa hero yüksekliğinin yarısına kadar kaydırılınca tamamen solar.
 * Opaklık doğrudan DOM'a yazılır (her scroll'da render yok).
 */
export default function HeroTitle({ children, top, className = "" }: { children: ReactNode; top: number | string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (mobile.matches || reduced.matches) {
        el.style.opacity = "";
        el.style.visibility = "";
        return;
      }
      // Hero 108svh; ekranın %20'si kaydırılınca tamamen solmuş olur
      const range = window.innerHeight * 0.2;
      const o = Math.max(0, 1 - window.scrollY / range);
      el.style.opacity = String(o);
      el.style.visibility = o === 0 ? "hidden" : "visible";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    reduced.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reduced.removeEventListener("change", update);
    };
  }, []);
  return (
    <div ref={ref} className={`pointer-events-none fixed inset-x-0 z-10 flex flex-col items-center text-center ${className}`} style={{ top }}>
      {children}
    </div>
  );
}
