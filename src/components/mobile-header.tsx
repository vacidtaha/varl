"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import SearchIcon from "@/components/icons/search";
import { Logo } from "@/components/logo";
import { headerThemeFor, menu, menuItemHref, quickLinks, search, slug } from "@/components/header-data";
import styles from "./mobile-header.module.css";
import { useHeaderSectionTheme } from "./use-header-section-theme";

type View =
  | { kind: "root" }
  | { kind: "section"; href: string }
  | { kind: "topic"; href: string; label: string }
  | { kind: "search" };

const ROOT: View = { kind: "root" };
const viewId = (view: View) => view.kind === "section" ? view.href : view.kind === "topic" ? `${view.href}/${slug(view.label)}` : view.kind;
const motionDuration = (duration: number) => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration;
const itemStyle = (index: number) => ({ "--item-index": Math.min(index, 7) }) as CSSProperties;
const subscribeScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};
const readAtTop = () => window.scrollY < 4;
const serverAtTop = () => true;

export default function MobileHeader() {
  const pathname = usePathname();
  return <MobileNavigation key={pathname} pathname={pathname} />;
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [surface, setSurface] = useState(false);
  const [stack, setStack] = useState<View[]>([ROOT]);
  const [changing, setChanging] = useState(false);
  const [query, setQuery] = useState("");
  const header = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scrollPositions = useRef(new Map<string, number>());
  const focusKey = useRef<string | null>(null);
  const panelId = useId();
  const router = useRouter();
  const view = stack[stack.length - 1];
  const key = viewId(view);
  const atTop = useSyncExternalStore(subscribeScroll, readAtTop, serverAtTop);
  const tinted = headerThemeFor(pathname) === "hero" && atTop && !surface;
  const overDarkSection = useHeaderSectionTheme(pathname);
  const sectionDark = overDarkSection && !surface;
  const entry = "href" in view ? menu.find((item) => item.href === view.href) : undefined;
  const previous = stack[stack.length - 2];
  const backLabel = previous?.kind === "topic" ? previous.label : previous?.kind === "section" ? menu.find((item) => item.href === previous.href)?.label ?? "Menu" : "Menu";
  const title = view.kind === "search" ? "Search VARL" : view.kind === "topic" ? `${view.label} menu` : entry ? `${entry.label} menu` : "Navigation";
  const results = query.trim() ? search(query) : null;

  const cancelTimers = useCallback(() => {
    clearTimeout(closeTimer.current);
    clearTimeout(switchTimer.current);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    cancelTimers();
    setOpen(false);
    setChanging(false);
    input.current?.blur();
    closeTimer.current = setTimeout(() => {
      setSurface(false);
      setStack([ROOT]);
      setQuery("");
      scrollPositions.current.clear();
      if (restoreFocus && opener.current?.isConnected) opener.current.focus({ preventScroll: true });
    }, motionDuration(600));
  }, [cancelTimers]);

  useEffect(() => () => cancelTimers(), [cancelTimers]);

  useEffect(() => {
    if (!surface) return;
    const outside = Array.from(document.querySelectorAll<HTMLElement>("main, footer"));
    const wasInert = outside.map((element) => element.inert);
    outside.forEach((element) => { element.inert = true; });

    // Keep the document's scroll viewport intact; contain gestures in the menu.
    const canScroll = (target: EventTarget | null, delta: number) => {
      const container = scroller.current;
      if (!container || !(target instanceof Node) || !container.contains(target) || container.closest("[inert]")) return false;
      const limit = Math.max(0, container.scrollHeight - container.clientHeight);
      return delta > 0 ? container.scrollTop < limit - 1 : container.scrollTop > 1;
    };
    let touchY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchY = null;
        return;
      }
      const nextY = event.touches[0].clientY;
      const delta = touchY === null ? 0 : touchY - nextY;
      touchY = nextY;
      if (delta === 0 || event.defaultPrevented) return;
      if (!canScroll(event.target, delta) && event.cancelable) event.preventDefault();
    };
    const onWheel = (event: WheelEvent) => {
      // Control-wheel is a pinch gesture on trackpads; horizontal input is not a vertical scroll.
      if (event.ctrlKey || event.deltaY === 0 || event.defaultPrevented) return;
      if (!canScroll(event.target, event.deltaY) && event.cancelable) event.preventDefault();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "Tab") {
        if (!header.current) return;
        const focusable = Array.from(header.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])")).filter((element) =>
          element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert], [aria-hidden="true"]') && getComputedStyle(element).visibility !== "hidden",
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first) {
          event.preventDefault();
          header.current.focus();
        } else if (event.shiftKey && (document.activeElement === first || !header.current.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !header.current.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
      if (event.key === " " && target?.closest('button, [role="button"]')) return;
      if (!["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(event.key)) return;
      event.preventDefault();
      const container = scroller.current;
      if (!container || container.closest("[inert]")) return;
      const page = container.clientHeight * 0.85;
      const delta = event.key === "ArrowUp" ? -40 : event.key === "ArrowDown" ? 40 : event.key === "PageUp" || (event.key === " " && event.shiftKey) ? -page : page;
      container.scrollTop = event.key === "Home" ? 0 : event.key === "End" ? container.scrollHeight : container.scrollTop + delta;
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    document.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      outside.forEach((element, index) => { element.inert = wasInert[index]; });
      document.removeEventListener("touchstart", onTouchStart, true);
      document.removeEventListener("touchmove", onTouchMove, true);
      document.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [surface, close]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const reset = () => {
      if (!desktop.matches) return;
      cancelTimers();
      setOpen(false);
      setSurface(false);
      setChanging(false);
      setStack([ROOT]);
      setQuery("");
      scrollPositions.current.clear();
    };
    desktop.addEventListener("change", reset);
    return () => desktop.removeEventListener("change", reset);
  }, [cancelTimers]);

  useLayoutEffect(() => {
    if (!open || changing) return;
    if (scroller.current) scroller.current.scrollTop = scrollPositions.current.get(key) ?? 0;
    const items = Array.from(content.current?.querySelectorAll<HTMLElement>("a[href], button, input") ?? []);
    const target = key === "search" ? input.current : items.find((item) => item.dataset.menuKey === focusKey.current) ?? items[0];
    target?.focus({ preventScroll: true });
    focusKey.current = null;
  }, [open, changing, key]);

  const show = (next: View[], restoreKey: string | null = null) => {
    clearTimeout(switchTimer.current);
    scrollPositions.current.set(key, scroller.current?.scrollTop ?? 0);
    focusKey.current = restoreKey;
    setChanging(true);
    switchTimer.current = setTimeout(() => {
      setStack(next);
      setChanging(false);
    }, motionDuration(180));
  };

  const goBack = () => {
    if (stack.length < 2) return;
    const restoreKey = view.kind === "section" ? view.href : view.kind === "topic" ? view.label : null;
    show(stack.slice(0, -1), restoreKey);
  };

  const openMenu = () => {
    cancelTimers();
    opener.current = menuButton.current;
    focusKey.current = null;
    scrollPositions.current.clear();
    setStack([ROOT]);
    setQuery("");
    setChanging(false);
    setSurface(true);
    setOpen(true);
  };

  const openSearch = () => {
    if (view.kind === "search" && open) return;
    cancelTimers();
    if (!open) {
      opener.current = searchButton.current;
      scrollPositions.current.clear();
    } else {
      scrollPositions.current.set(key, scroller.current?.scrollTop ?? 0);
    }
    // Keep focus in the tap event so the software keyboard opens on iOS.
    flushSync(() => {
      setStack([...(open ? stack : [ROOT]), { kind: "search" }]);
      setChanging(false);
      setSurface(true);
      setOpen(true);
    });
    input.current?.focus({ preventScroll: true });
  };

  const navigate = (href: string) => {
    close(false);
    router.push(href);
  };

  const primaryClass = `${styles.primaryList} ${view.kind === "root" ? styles.rootList : ""}`;

  return (
    <div className={styles.root}>
      <header
        ref={header}
        className={styles.header}
        data-open={open}
        data-surface={surface}
        data-search={view.kind === "search"}
        data-tinted={tinted || undefined}
        data-section-dark={sectionDark || undefined}
        role={surface ? "dialog" : undefined}
        aria-modal={surface || undefined}
        aria-label={surface ? title : undefined}
        tabIndex={-1}
      >
        {surface && <div className={styles.surface} aria-hidden="true" />}
        <div className={styles.bar}>
          <div className={styles.brandSlot}>
            <Link href="/" onClick={() => close(false)} aria-label="VARL" className={styles.logo}><Logo /></Link>
          </div>
          <button ref={searchButton} type="button" aria-label="Search" onClick={openSearch} className={styles.searchButton} disabled={view.kind === "search" && open}>
            <SearchIcon size={17} strokeWidth={1.35} handleEnd={14.3} />
          </button>
          <button ref={menuButton} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls={panelId} onClick={() => open ? close() : openMenu()} className={styles.menuButton}>
            <span aria-hidden="true" /><span aria-hidden="true" />
          </button>
        </div>

        {surface && <nav id={panelId} aria-label="Mobile navigation" className={styles.viewport} aria-hidden={!open} inert={!open}>
          <div ref={scroller} className={styles.scrollArea}>
            {stack.length > 1 && (
              <div className={styles.backRow}>
                <button type="button" className={styles.backButton} aria-label={`Back to ${backLabel}`} onClick={goBack}>
                  <CaretLeft size={16} weight="regular" aria-hidden="true" />
                  Back
                </button>
              </div>
            )}
            <div ref={content} className={styles.content} data-changing={changing} inert={changing}>
              <div key={`${surface ? "open" : "closed"}-${key}`} className={styles.entry}>
                {view.kind === "root" && (
                  <ul className={primaryClass}>
                    {menu.map((item, index) => (
                      <li key={item.href} className={styles.item} style={itemStyle(index)}>
                        <button type="button" className={styles.primaryButton} data-menu-key={item.href} onClick={() => show([...stack, { kind: "section", href: item.href }])}>
                          {item.label}<CaretRight className={styles.chevron} size={16} weight="regular" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {view.kind === "section" && entry && (
                  <>
                    <Link href={entry.href} onClick={() => close(false)} className={`${styles.primaryLink} ${styles.overview}`}>Explore {entry.label}<CaretRight className={styles.chevron} size={16} weight="regular" aria-hidden="true" /></Link>
                    <ul className={styles.primaryList}>
                      {entry.items.map((label, index) => (
                        <li key={label} className={styles.item} style={itemStyle(index)}>
                          {entry.perItem?.[label]?.length ? (
                            <button type="button" className={styles.primaryButton} data-menu-key={label} onClick={() => show([...stack, { kind: "topic", href: entry.href, label }])}>
                              {label}<CaretRight className={styles.chevron} size={16} weight="regular" aria-hidden="true" />
                            </button>
                          ) : (
                            <Link href={menuItemHref(entry.href, label)} onClick={() => close(false)} className={styles.primaryLink}>{label}</Link>
                          )}
                        </li>
                      ))}
                    </ul>
                    {entry.sections?.map((section) => (
                      <section key={section.title} className={styles.group}>
                        <h2 className={styles.sectionLabel}>{section.title}</h2>
                        <ul className={styles.secondaryList}>
                          {section.items.map((label) => <li key={label}><Link href={menuItemHref(section.base, label)} onClick={() => close(false)} className={styles.secondaryLink}>{label}</Link></li>)}
                        </ul>
                      </section>
                    ))}
                  </>
                )}

                {view.kind === "topic" && entry && (
                  <>
                    <Link href={menuItemHref(entry.href, view.label)} onClick={() => close(false)} className={`${styles.primaryLink} ${styles.overview}`}>Explore {view.label}<CaretRight className={styles.chevron} size={16} weight="regular" aria-hidden="true" /></Link>
                    <ul className={`${styles.secondaryList} ${styles.topicList}`}>
                      {entry.perItem?.[view.label]?.map((label, index) => (
                        <li key={label} className={styles.item} style={itemStyle(index)}>
                          <Link href={menuItemHref(`${entry.href}/${slug(view.label)}`, label)} onClick={() => close(false)} className={styles.secondaryLink}>{label}</Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {view.kind === "search" && (
                  <div role="search" aria-label="Search VARL">
                    <div className={styles.searchField}>
                      <SearchIcon size={22} strokeWidth={1.5} />
                      <input ref={input} type="search" aria-label="Search VARL" placeholder="Search VARL" autoComplete="off" spellCheck={false} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.nativeEvent.isComposing && results?.[0]) { event.preventDefault(); navigate(results[0].href); }
                      }} />
                      {query && <button type="button" aria-label="Clear search" className={styles.clearButton} onClick={() => { setQuery(""); input.current?.focus(); }}><X size={16} weight="regular" /></button>}
                    </div>
                    <div className={styles.results}>
                      <h2 className={styles.sectionLabel}>{results ? "Results" : "Quick Links"}</h2>
                      <p className={styles.srOnly} role="status">{results ? `${results.length} results available` : `${quickLinks.length} quick links available`}</p>
                      {results?.length === 0 ? <p className={styles.emptyState}>No results for “{query.trim()}”.</p> : (
                        <ul className={styles.secondaryList}>
                          {(results ?? quickLinks.map((link) => ({ ...link, path: [] as string[] }))).map((result) => (
                            <li key={result.href}>
                              <Link href={result.href} onClick={() => close(false)} className={styles.resultLink}>
                                <ArrowRight size={16} weight="regular" aria-hidden="true" />
                                <span className={styles.resultText}>{result.label}{result.path.length > 0 && <span className={styles.resultPath}>{result.path.join(" · ")}</span>}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>}
      </header>
    </div>
  );
}
