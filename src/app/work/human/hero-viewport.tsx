"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { mobileOpeningHeight } from "./mobile-opening-height";

/** Keeps the white section below Safari's entire opening screen, including its floating controls. */
export default function HeroViewport({ children, className, style }: {
  children: ReactNode;
  className: string;
  style: CSSProperties;
}) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    const end = element?.querySelector<HTMLElement>("[data-human-opening-end]");
    if (!element || !end) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const touch = window.matchMedia("(pointer: coarse)");
    const visual = window.visualViewport;
    let openingEnd = 0;
    let frame = 0;

    const paintBackdrop = () => {
      const viewportBottom = window.scrollY + (visual?.offsetTop ?? 0) + (visual?.height ?? window.innerHeight);
      const full = mobile.matches && openingEnd >= viewportBottom - 1;
      // Native browser chrome must follow the visible opening, not the header's
      // four-pixel "at top" state. Open menu/region surfaces take precedence in CSS.
      if (full && element.dataset.humanOpening !== "full") element.dataset.humanOpening = "full";
      else if (!full && element.dataset.humanOpening) delete element.dataset.humanOpening;
    };
    const scheduleBackdrop = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; paintBackdrop(); });
    };
    const measure = () => {
      openingEnd = end.getBoundingClientRect().top + window.scrollY;
      paintBackdrop();
    };
    const update = () => {
      // Pinching changes the visual viewport, not the document's opening size.
      if (Math.abs((visual?.scale ?? 1) - 1) <= 0.01) {
        const height = mobile.matches ? mobileOpeningHeight({
          layoutWidth: window.innerWidth,
          screenWidth: window.screen.width,
          screenHeight: window.screen.height,
          scale: visual?.scale ?? 1,
          touch: touch.matches && navigator.maxTouchPoints > 0,
        }) : null;
        if (height === null) {
          element.style.removeProperty("--human-screen-height");
        } else {
          const value = `${height}px`;
          if (element.style.getPropertyValue("--human-screen-height") !== value) {
            element.style.setProperty("--human-screen-height", value);
          }
        }
      }
      measure();
    };
    update();
    const geometry = new ResizeObserver(measure);
    geometry.observe(element);
    window.addEventListener("resize", update);
    window.addEventListener("pageshow", update);
    window.addEventListener("scroll", scheduleBackdrop, { passive: true });
    visual?.addEventListener("resize", update);
    visual?.addEventListener("scroll", scheduleBackdrop, { passive: true });
    mobile.addEventListener("change", update);
    touch.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      geometry.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("scroll", scheduleBackdrop);
      visual?.removeEventListener("resize", update);
      visual?.removeEventListener("scroll", scheduleBackdrop);
      mobile.removeEventListener("change", update);
      touch.removeEventListener("change", update);
    };
  }, []);

  return <div ref={root} className={className} style={style} data-human-opening="full">{children}</div>;
}
