"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hero alt metni: kaydırırken sayfadan biraz daha hızlı yukarı çıkar (hafif paralaks);
 * hero geçildikten sonra sabitlenir. Dönüşüm doğrudan DOM'a yazılır.
 */
export default function HeroCopy({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (mobile.matches || reduced.matches) {
        el.style.transform = "";
        return;
      }
      const hero = window.innerHeight * 1.08; // 108svh
      const y = Math.min(window.scrollY, hero);
      el.style.transform = `translateY(${-y * 0.1}px)`;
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
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
