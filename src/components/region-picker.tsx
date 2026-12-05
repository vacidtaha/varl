"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { X } from "@phosphor-icons/react";
import { continents } from "@/components/regions";
import styles from "./region-picker.module.css";

export default function RegionPicker({ current = "United States" }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open || !overlayRef.current) return;
    const trigger = triggerRef.current;
    const oldOverflow = document.body.style.overflow;
    const oldOverlay = document.documentElement.dataset.overlay;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.overlay = "true";

    // The panel lives inside the footer: isolate siblings, never its ancestors.
    const outside = new Map<HTMLElement, boolean>();
    let branch: HTMLElement = overlayRef.current;
    while (branch.parentElement && branch.parentElement !== document.documentElement) {
      const parent: HTMLElement = branch.parentElement;
      Array.from(parent.children).forEach((element) => {
        if (element !== branch && element instanceof HTMLElement) {
          outside.set(element, element.inert);
          element.inert = true;
        }
      });
      branch = parent;
    }

    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"))
        .filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const outsidePanel = !panelRef.current.contains(document.activeElement);
      if (first && last && event.shiftKey && (document.activeElement === first || outsidePanel)) {
        event.preventDefault();
        last.focus();
      } else if (first && !event.shiftKey && (document.activeElement === last || outsidePanel)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = oldOverflow;
      if (oldOverlay === undefined) delete document.documentElement.dataset.overlay;
      else document.documentElement.dataset.overlay = oldOverlay;
      outside.forEach((wasInert, element) => { element.inert = wasInert; });
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        className={styles.trigger}
      >
        {current}
      </button>
      <div ref={overlayRef} className={styles.overlay} data-open={open} aria-hidden={!open} inert={!open}>
        <button type="button" className={styles.backdrop} onClick={close} tabIndex={-1} aria-hidden="true" aria-label="Close region selector" />
        <section
          ref={panelRef}
          id={id}
          role="dialog"
          aria-modal={open || undefined}
          aria-label="Choose your country or region"
          aria-describedby={`${id}-description`}
          className={styles.panel}
        >
          <button ref={closeRef} type="button" aria-label="Close region selector" onClick={close} className={styles.closeButton}>
            <X size={20} weight="light" aria-hidden="true" />
          </button>
          <div ref={scrollRef} className={styles.scroller}>
            <div className={styles.content}>
              <div className={styles.intro}>
                <h2 className={styles.title}>Built for everyone. Tailored to where you are.</h2>
                <p id={`${id}-description`} className={styles.description}>
                  Programs, technologies, and research access vary by country and
                  region, reflecting local regulations, clinical and biosafety
                  requirements, and infrastructure partnerships. Choose your
                  location to see what is available where you are.
                </p>
              </div>
              {continents.map((continent) => (
                <section key={continent.title} className={styles.continent}>
                  <h3 className={styles.continentTitle}>{continent.title}</h3>
                  <ul className={styles.countries}>
                    {continent.regions.map((region) => (
                      <li key={region.code}>
                        <Link href={`/choose-country-region/${region.code}`} onClick={close} className={styles.country}>
                          {region.name}{" "}<span className={styles.language}>({region.lang})</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <p className={styles.global}>
                <Link href="/choose-country-region/global" onClick={close}>Continue to the global site</Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
