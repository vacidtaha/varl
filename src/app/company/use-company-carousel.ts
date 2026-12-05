"use client";

import { useEffect, useId, useRef, useState } from "react";

/** One card per action, with the same native scrolling used by touch gestures. */
export function useCompanyCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [position, setPosition] = useState({ atStart: true, atEnd: false });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const next = {
        atStart: element.scrollLeft <= 2,
        atEnd: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2,
      };
      setPosition(previous => previous.atStart === next.atStart && previous.atEnd === next.atEnd ? previous : next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    Array.from(element.children).forEach(card => observer.observe(card));
    element.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const page = (direction: -1 | 1) => {
    const element = ref.current;
    if (!element) return;
    const cards = Array.from(element.children) as HTMLElement[];
    const origin = cards[0]?.offsetLeft ?? 0;
    const offsets = cards.map(card => card.offsetLeft - origin);
    const current = element.scrollLeft;
    const target = direction > 0
      ? offsets.find(offset => offset > current + 2) ?? element.scrollWidth
      : offsets.findLast(offset => offset < current - 2) ?? 0;
    element.scrollTo({
      left: Math.min(element.scrollWidth - element.clientWidth, Math.max(0, target)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return { ref, id, ...position, page };
}
