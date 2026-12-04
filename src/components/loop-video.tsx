"use client";

import { useEffect, useRef } from "react";

/**
 * Sessiz, döngülü arka plan videosu. Yalnızca ekranda görünürken oynar: bölüm görünür olduğunda başlar,
 * ekrandan çıkınca durur (kaynak ve pil tasarrufu). Kutunun tamamını kaplar (object-cover).
 */
export default function LoopVideo({
  src,
  poster,
  className = "",
}: {
  src: string;
  poster?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.1 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
