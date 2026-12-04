"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hero başlığı: ekranda sabit durur, sayfa hero yüksekliğinin yarısına kadar kaydırılınca tamamen solar.
 * Opaklık doğrudan DOM'a yazılır (her scroll'da render yok).
 */
export default function HeroTitle({ children, top }: { children: ReactNode; top: number | string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      // Hero 108svh; ekranın %20'si kaydırılınca tamamen solmuş olur
      const range = window.innerHeight * 0.2;
      const o = Math.max(0, 1 - window.scrollY / range);
      el.style.opacity = String(o);
      el.style.visibility = o === 0 ? "hidden" : "visible";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div ref={ref} className="pointer-events-none fixed inset-x-0 z-10 flex flex-col items-center text-center" style={{ top }}>
      {children}
    </div>
  );
}
