"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)"; // Apple'ın belirme eğrisi

/**
 * Apple tarzı yumuşak belirme: öğe görünürlüğün belirli bir kısmına girince yalnızca solarak (hareket yok) belirir,
 * bir kez oynar. `delay` ile kademeli sıra kurulur. Hareket azaltma tercihinde animasyonsuz gösterilir.
 */
export default function Reveal({
  children,
  delay = 0,
  duration = 1000,
  threshold = 0.2,
  className,
  style,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number; // ms
  duration?: number; // ms
  threshold?: number; // görünür oran eşiği
  className?: string;
  style?: CSSProperties;
  as?: "div" | "section" | "article" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const io = new IntersectionObserver(
      (entries) => {
        if (reduce || entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    <Tag
      // Tag birleşik tür; ref'i genel HTMLElement olarak veriyoruz
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transition: `opacity ${duration}ms ${EASE} ${delay}ms`,
      }}
    >
      {children}
    </Tag>
  );
}
