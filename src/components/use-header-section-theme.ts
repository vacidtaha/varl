"use client";

import { useEffect, useState } from "react";

/** Match a section's surface at the lower edge of the mobile navigation bar. */
export function useHeaderSectionTheme(pathname: string) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let frame = 0;
    const mobile = window.matchMedia("(max-width: 767px)");
    const update = () => {
      frame = 0;
      const section = mobile.matches
        ? document.querySelector<HTMLElement>('[data-header-theme="dark"]')
        : null;
      const bounds = section?.getBoundingClientRect();
      const next = !!bounds && bounds.height > 0 && bounds.top <= 48 && bounds.bottom > 48;
      setDark((current) => current === next ? current : next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const layout = new ResizeObserver(schedule);
    const main = document.querySelector("main");
    if (main) layout.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    mobile.addEventListener("change", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      mobile.removeEventListener("change", schedule);
    };
  }, [pathname]);

  return dark;
}
