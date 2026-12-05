"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import SearchIcon from "@/components/icons/search";
import { Logo } from "@/components/logo";
import { headerThemeFor, menu, menuItemHref, quickLinks, search, slug } from "@/components/header-data";

const BAR = 48; // masaüstüyle aynı şerit yüksekliği (sayfa üst boşlukları buna göre)
const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const OPEN_MS = 480; // Apple mobil globalnav: panel 0.48s açılır
const ITEM_MS = 320; // öğe belirme süresi (masaüstü paneliyle aynı)
const STAGGER = 40; // öğeler arası gecikme
const SWITCH_MS = 120; // görünümler arası geçiş (Apple: 120ms; yeni içerik 2× sürede, 1× gecikmeyle)
const SEARCH = "__search";

/** Görünüm: kök liste, bir menünün alt listesi (href) veya arama */
type View = "root" | string;

/**
 * Mobil header (Apple globalnav mobil modeli). Kapalıyken 48px şerit: solda iki çizgili menü düğmesi, ortada
 * logo, sağda arama. Açılınca header tüm ekranı kaplar; çizgiler X'e döner. İçerik kademeli (drill-down):
 * önce yalnızca Work / Research / Company; birine dokununca liste söner ve o menünün öğeleri
 * masaüstü panelindeki gibi üstten alta kademeli belirir; üstte geri oku. Arama simgesi arama görünümünü açar.
 * Açıkken sayfa kaydırması kilitlenir; sayfa değişince kapanır. Yalnızca md altı; masaüstü header'ına dokunmaz.
 */
export default function MobileHeader() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("root");
  // Zemin: açılışta hemen opak; kapanışta yükseklik tamamen inene kadar opak kalır (arkası görünmesin)
  const [solid, setSolid] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null); // panel içi kaydırma alanı
  const resetScroll = () => {
    if (scroller.current) scroller.current.scrollTop = 0;
  };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pathname = usePathname();
  const router = useRouter();

  // Hero sayfalarında en üstteyken şeffaf + beyaz
  const theme = headerThemeFor(pathname);
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    if (theme !== "hero") return;
    const update = () => setAtTop(window.scrollY < 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [theme, pathname]);
  const tinted = theme === "hero" && atTop && !open && !solid;

  // Sayfa değişince kapan (render sırasında durum düzeltme; geri/ileri gezinmeyi de kapsar)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setView("root");
    setQuery("");
  }

  // Açıkken kaydırma kilidi ve Esc
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Görünüm değişimi (masaüstü menüler arası geçişle aynı): görünümler üst üste; eskisi yerinde söner,
  // yenisi 120ms sonra 240ms'de yerinde belirir. Kayma yok, kademe yok.
  const [switching, setSwitching] = useState(false);
  const switchTo = (v: View) => {
    if (v === view) return;
    clearTimeout(timer.current);
    setSwitching(true);
    setView(v);
    // Eski görünüm söndükten sonra kaydırmayı başa al: yeni görünüm hep en üstten başlar
    setTimeout(resetScroll, SWITCH_MS);
    if (v === SEARCH) setTimeout(() => input.current?.focus({ preventScroll: true }), SWITCH_MS);
    timer.current = setTimeout(() => setSwitching(false), SWITCH_MS * 3);
  };
  const close = () => {
    setOpen(false);
    clearTimeout(timer.current);
    // Kapanış animasyonu bitince köke dön
    timer.current = setTimeout(() => {
      setView("root");
      setQuery("");
      setSolid(false);
      resetScroll();
    }, OPEN_MS);
  };
  const openMenu = () => {
    clearTimeout(timer.current);
    setView("root");
    setSolid(true);
    setOpen(true);
    resetScroll();
  };
  const openSearch = () => {
    clearTimeout(timer.current);
    if (!open) {
      setView(SEARCH);
      setSolid(true);
      setOpen(true);
      setTimeout(() => input.current?.focus({ preventScroll: true }), OPEN_MS / 2);
    } else switchTo(SEARCH);
  };
  const go = (href: string) => {
    close();
    router.push(href);
  };

  // Öğe stili: yalnızca opaklık (kayma yok). İlk açılışta üstten alta kademeli; görünüm geçişinde hepsi birlikte,
  // 120ms gecikme + 240ms (masaüstü panel geçişi). Ayrılan görünüm 120ms'de söner.
  const item = (active: boolean, i: number): CSSProperties => {
    const on = open && active;
    const t = on
      ? switching
        ? `${SWITCH_MS * 2}ms ${EASE} ${SWITCH_MS}ms`
        : `${ITEM_MS}ms ${EASE} ${80 + i * STAGGER}ms`
      : `${SWITCH_MS}ms ${EASE} 0ms`;
    return { opacity: on ? 1 : 0, transition: `opacity ${t}` };
  };
  // Görünüm katmanı: üst üste dururlar; aktif olmayan tıklanamaz ve geçiş bitince gizlenir
  const layer = (active: boolean): CSSProperties => ({
    pointerEvents: active && open ? "auto" : "none",
    visibility: active ? "visible" : "hidden",
    transition: `visibility 0s linear ${active ? 0 : SWITCH_MS * 3}ms`,
  });

  const results = query.trim() ? search(query) : null;
  const rowClass =
    "flex w-full items-center justify-between py-[12px] text-left text-[40px] font-semibold tracking-[-0.03em] text-text-strong";

  return (
    <div className="relative z-50 md:hidden" style={{ height: BAR }}>
      <header
        data-tinted={tinted || undefined}
        className="fixed inset-x-0 top-0 flex flex-col overflow-hidden"
        style={{
          height: open ? "100dvh" : BAR,
          backgroundColor: tinted
            ? "transparent"
            : solid
              ? "var(--surface-2)"
              : "color-mix(in srgb, var(--surface-2) 80%, transparent)",
          backdropFilter: tinted || solid ? "none" : "saturate(180%) blur(20px)",
          WebkitBackdropFilter: tinted || solid ? "none" : "saturate(180%) blur(20px)",
          // Açılışta zemin anında opaklaşır; kapanışta yükseklik inince (solid düşünce) kısa sürede yarı saydama döner
          transition: `height ${OPEN_MS}ms ${EASE}, background-color ${solid ? 0 : 200}ms ${EASE}`,
        }}
      >
        {/* Şerit: sol menü düğmesi, orta logo, sağ arama */}
        <div className="grid shrink-0 grid-cols-[44px_1fr_44px] items-center px-2" style={{ height: BAR }}>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => (open ? close() : openMenu())}
            className="relative flex h-11 w-11 items-center justify-center text-text-strong [[data-tinted]_&]:text-white"
          >
            {/* İki çizgi → X: çizgiler ortaya gelir ve ±45° döner */}
            {[0, 1].map((k) => (
              <span
                key={k}
                aria-hidden="true"
                className="absolute h-px w-[17px] bg-current"
                style={{
                  transform: open
                    ? `translateY(0) rotate(${k === 0 ? 45 : -45}deg)`
                    : `translateY(${k === 0 ? -3.5 : 3.5}px) rotate(0deg)`,
                  transition: `transform ${OPEN_MS * 0.6}ms ${EASE}`,
                }}
              />
            ))}
          </button>
          <Link href="/" onClick={close} aria-label="VARL" className="flex items-center justify-center">
            <Logo />
          </Link>
          <button
            type="button"
            aria-label="Search"
            onClick={openSearch}
            className="flex h-11 w-11 items-center justify-center text-text-strong transition-colors duration-[240ms] [[data-tinted]_&]:text-white"
          >
            <SearchIcon size={17} strokeWidth={1.5} />
          </button>
        </div>

        {/* Açık panel içeriği: görünümler üst üste, yerinde çapraz solma. Kenardan değil, ortaya yakın; büyük yazı */}
        <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto" aria-hidden={!open}>
          {/* Kök liste */}
          <ul className="absolute inset-x-0 top-0 flex flex-col px-14 pt-10 pb-16" style={layer(view === "root")}>
            {menu.map((m, i) => (
              <li key={m.href} style={item(view === "root", i)}>
                <button type="button" onClick={() => switchTo(m.href)} className={rowClass}>
                  {m.label}
                  <CaretRight size={18} weight="bold" aria-hidden="true" className="text-text-tertiary" />
                </button>
              </li>
            ))}
          </ul>

          {/* Menü alt listeleri: her menü kendi katmanında */}
          {menu.map((m) => {
            const on = view === m.href;
            const base = m.items.length + 2;
            return (
              <div key={m.href} className="absolute inset-x-0 top-0 px-14 pt-10 pb-16" style={layer(on)}>
                <button
                  type="button"
                  onClick={() => switchTo("root")}
                  className="-ml-1 flex items-center gap-1 py-2 text-[15px] font-medium text-text-secondary"
                  style={item(on, 0)}
                >
                  <CaretLeft size={14} weight="bold" aria-hidden="true" />
                  Back
                </button>
                <Link href={m.href} onClick={close} className="mt-4 block text-[13px] text-text-tertiary" style={item(on, 1)}>
                  Explore {m.label}
                </Link>
                <ul className="mt-1 flex flex-col">
                  {m.items.map((it, i) => (
                    <li key={it} style={item(on, i + 2)}>
                      <Link
                        href={menuItemHref(m.href, it)}
                        onClick={close}
                        className="block py-[10px] text-[40px] font-semibold tracking-[-0.03em] text-text-strong"
                      >
                        {it}
                      </Link>
                      {/* Work: her alanın "More from" alt bölümleri hemen altında açık durur */}
                      {m.perItem?.[it] && (
                        <div className="mt-1 mb-6">
                          <p className="pb-2 text-[13px] text-text-tertiary">More from {it}</p>
                          <ul className="flex flex-col">
                            {m.perItem[it].map((sub) => (
                              <li key={sub}>
                                <Link
                                  href={menuItemHref(`${m.href}/${slug(it)}`, sub)}
                                  onClick={close}
                                  className="block py-[8px] text-[17px] font-medium text-text"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {(m.sections ?? []).map((sec, g) => (
                  <div key={sec.title} className="mt-8">
                    <p className="pb-2 text-[13px] text-text-tertiary" style={item(on, base + g * 7)}>
                      {sec.title}
                    </p>
                    <ul className="flex flex-col">
                      {sec.items.map((it, i) => (
                        <li key={it} style={item(on, base + 1 + g * 7 + i)}>
                          <Link href={menuItemHref(sec.base, it)} onClick={close} className="block py-[8px] text-[17px] font-medium text-text">
                            {it}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );
          })}

          {/* Arama */}
          <div className="absolute inset-x-0 top-0 px-14 pt-8 pb-16" style={layer(view === SEARCH)}>
            <label
              className="flex h-12 items-center gap-3 rounded-[12px] bg-[color-mix(in_srgb,var(--text)_6%,var(--surface-2))] px-4 text-text-tertiary"
              style={item(view === SEARCH, 0)}
            >
              <SearchIcon size={16} strokeWidth={1.5} />
              <input
                ref={input}
                type="search"
                placeholder="Search VARL"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results?.[0]) go(results[0].href);
                }}
                tabIndex={view === SEARCH && open ? 0 : -1}
                className="w-full bg-transparent text-[19px] text-text outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" aria-label="Clear" onClick={() => setQuery("")} className="text-text-tertiary">
                  <X size={15} weight="light" />
                </button>
              )}
            </label>
            <p className="mt-8 pb-2 text-[13px] text-text-tertiary" style={item(view === SEARCH, 1)}>
              {results ? (results.length ? "Results" : "No results") : "Quick Links"}
            </p>
            {/* key=query → her yazımda liste yeniden kurulur ve öğeler kademeli gelir */}
            <ul key={query.trim()} className="flex flex-col">
              {(results ?? quickLinks.map((q) => ({ ...q, path: [] as string[] }))).map((r, i) => (
                <li
                  key={r.href}
                  className={results ? "animate-[fade-up_240ms_cubic-bezier(0.4,0,0.6,1)_both]" : undefined}
                  style={results ? { animationDelay: `${i * 25}ms` } : item(view === SEARCH, i + 2)}
                >
                  <Link
                    href={r.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(r.href);
                    }}
                    className="flex items-center gap-3 py-[11px] text-[20px] text-text"
                  >
                    <ArrowRight size={15} className="text-text-tertiary" />
                    {r.label}
                    {r.path.length > 0 && <span className="text-[13px] text-text-tertiary">{r.path.join(" · ")}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>
    </div>
  );
}
