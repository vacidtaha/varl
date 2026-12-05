"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CaretDown, X } from "@phosphor-icons/react";
import SearchIcon from "@/components/icons/search";
import { Logo } from "@/components/logo";
import { usePathname, useRouter } from "next/navigation";
import {
  headerThemeFor,
  menu,
  menuItemHref,
  quickLinks,
  search,
  slug,
  type MenuEntry,
  type Section,
} from "@/components/header-data";

const BAR_HEIGHT = 48;

// Açılan panelin iç ölçüleri
const PANEL_PAD_TOP = 36;
const PANEL_PAD_BOTTOM = 44;
const ITEM_HEIGHT = 48; // sol ana bağlantılar
const SIDE_ITEM_HEIGHT = 30; // sağ küçük bölümler
const HEADING_HEIGHT = 32; // "Explore Work" / "More from …" başlıkları
const SEARCH_BOX_HEIGHT = 56;
const QUICK_LINKS_GAP = 28; // kutu ile "Quick Links" arası
const QUICK_ITEM_HEIGHT = 30;
const SEARCH = "__search";

// Apple globalnav: süre = clamp(240ms, panelYüksekliği / 2, 480ms), eğri iki yönde aynı
const APPLE_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const CLOSE_DELAY = 120;
const STAGGER = 35; // öğeler arası gecikme (Apple: 20ms)
const GROUP_DELAY = 80; // Apple: her sütun bir öncekinden 80ms sonra başlar
const SWITCH_DURATION = 120; // Apple: menüler arası yükseklik geçişi

/** Bir menünün sağ bölümleri (Work'te sol öğeye göre değişir) */
function sectionsFor(m: MenuEntry, hovered: string | null): Section[] {
  if (m.perItem) {
    const key = hovered && m.perItem[hovered] ? hovered : m.items[0];
    return [
      {
        title: `More from ${key}`,
        base: `${m.href}/${slug(key)}`,
        items: m.perItem[key],
      },
    ];
  }
  return m.sections ?? [];
}

function columnHeight(itemCount: number, itemHeight: number) {
  return HEADING_HEIGHT + itemCount * itemHeight;
}

type ItemStyle = (
  visible: boolean,
  i: number,
  total: number,
  group: number,
) => CSSProperties;

/** Sağdaki küçük sütunun içeriği (başlık + linkler) */
/** Açılan menüdeki bağlantıların solunda hover'da yerinde beliren nokta (Link'e `group` sınıfı gerekir) */
function HoverArrow({ size }: { size: number }) {
  const dot = Math.max(4, Math.round(size / 3));
  return (
    <span
      aria-hidden="true"
      className="absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-full bg-current opacity-0 transition-opacity duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:opacity-100"
      style={{ width: dot, height: dot }}
    />
  );
}

function SideColumn({
  title,
  base,
  items,
  visible,
  group,
  itemStyle,
}: {
  title: string;
  base: string;
  items: string[];
  visible: boolean;
  group: number;
  itemStyle: ItemStyle;
}) {
  const total = items.length + 1;
  return (
    <>
      <li
        className="text-[12px] text-text-tertiary"
        style={{
          height: HEADING_HEIGHT,
          ...itemStyle(visible, 0, total, group),
        }}
      >
        {title}
      </li>
      {items.map((item, i) => (
        <li
          key={item}
          style={{
            height: SIDE_ITEM_HEIGHT,
            ...itemStyle(visible, i + 1, total, group),
          }}
        >
          <Link
            href={menuItemHref(base, item)}
            tabIndex={visible ? 0 : -1}
            className="group relative text-[14px] font-medium text-text"
          >
            {item}
            <HoverArrow size={10} />
          </Link>
        </li>
      ))}
    </>
  );
}

/**
 * Yapı (Apple globalnav modeli):
 * - Header tek bir "açık panel" durumu tutar: active = menü href | arama | null.
 * - Açılma: üst bağlantıya hover. Kapanma: mouse header'dan çıkar, sayfa kaydırılır, Esc,
 *   ya da header içinde bir bağlantıya tıklanır (tıklamada animasyonsuz — Apple'da sayfa değişir, panel yok olur).
 * - Görünüm: sayfa temasını bildirir (headerThemeFor); "hero" sayfada en üstteyken header şeffaf + beyaz yazı.
 *   Bunun için kaydırma durumunu header kendisi izler; sayfalar header'a dokunmaz.
 */
export default function Header() {
  const [active, setActive] = useState<string | null>(null);
  // Açık menüden başka menüye geçiş: Apple gibi kısa (120ms), kademesiz
  const [switching, setSwitching] = useState(false);
  // Work'te sol öğenin üzerine gelince sağ bölüm değişir
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  // Sol öğeler arası geçiş (Human → Energy): menüler arası geçişle aynı animasyon
  const [itemSwitching, setItemSwitching] = useState(false);
  // Tıklamayla kapanış: geçişler bir anlığına kapalı
  const [instant, setInstant] = useState(false);
  // Performans: panel opaklaşınca backdrop blur kapatılır (Safari'de hover repaint'leri blur'u
  // yeniden hesaplatıp takılmaya yol açıyor)
  const [blurOff, setBlurOff] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const current = menu.find((m) => m.href === active) ?? null;
  const open = active !== null;

  // Görünüm: sayfanın teması + sayfanın en üstte olup olmadığı
  const pathname = usePathname();
  const theme = headerThemeFor(pathname);
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    if (theme !== "hero") return;
    const update = () => setAtTop(window.scrollY < 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [theme, pathname]);
  const tinted = theme === "hero" && atTop && !open;

  const show = (href: string) => {
    setSwitching(active !== null && active !== href);
    setItemSwitching(false);
    setActive(href);
    setHoveredItem(null);
    clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => setBlurOff(true), 260);
  };
  const hide = (mode: "animated" | "instant" = "animated") => {
    setSwitching(false);
    setItemSwitching(false);
    setActive(null);
    setHoveredItem(null);
    clearTimeout(blurTimer.current);
    setBlurOff(false);
    if (mode === "instant") {
      setInstant(true);
      setTimeout(() => setInstant(false), 50);
    }
  };
  useEffect(() => () => clearTimeout(blurTimer.current), []);

  // Header içindeki bir bağlantıya tıklanınca panel anında kapanır. Bağlantı zaten açık olan sayfaya
  // bölüm hedefi olmadan gidiyorsa sayfa başa alınır; hash bağlantısını Next.js kaydırır.
  const onHeaderClick = (e: React.MouseEvent<HTMLElement>) => {
    const a = (e.target as Element).closest("a");
    if (!a) return;
    hide("instant");
    const destination = new URL(a.href, location.href);
    if (destination.pathname === pathname && !destination.hash) window.scrollTo({ top: 0 });
  };

  // Panel açıkken: sayfa kaydırma jesti (panel içi kaydırma hariç) ve Esc kapatır
  useEffect(() => {
    if (!open) return;
    const close = () => hide();
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("header")) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("wheel", onGesture, { passive: true });
    window.addEventListener("touchmove", onGesture, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("wheel", onGesture);
      window.removeEventListener("touchmove", onGesture);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectedKey = (m: MenuEntry) =>
    hoveredItem && m.perItem?.[hoveredItem] ? hoveredItem : m.items[0];

  const isSearch = active === SEARCH;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const results = query.trim() ? search(query) : null;
  // Arama panelinde listelenen satır sayısı (sonuç yoksa "No results" satırı)
  const searchRows = results ? Math.max(results.length, 1) : quickLinks.length;
  const currentSections = current ? sectionsFor(current, hoveredItem) : [];
  const panelHeight = current
    ? PANEL_PAD_TOP +
      Math.max(
        columnHeight(current.items.length, ITEM_HEIGHT),
        ...currentSections.map((s) =>
          columnHeight(s.items.length, SIDE_ITEM_HEIGHT),
        ),
      ) +
      PANEL_PAD_BOTTOM
    : isSearch
      ? PANEL_PAD_TOP +
        SEARCH_BOX_HEIGHT +
        QUICK_LINKS_GAP +
        HEADING_HEIGHT +
        searchRows * QUICK_ITEM_HEIGHT +
        PANEL_PAD_BOTTOM
      : 0;
  const height = BAR_HEIGHT + panelHeight;

  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isSearch) searchRef.current?.focus({ preventScroll: true });
  }, [isSearch]);

  const go = (href: string) => {
    hide();
    setQuery("");
    router.push(href);
  };
  const duration = Math.min(480, Math.max(240, panelHeight / 2));
  const blurDelay = Math.round(duration * 0.7);

  /**
   * Apple: açılış 320ms, gecikme (grup+1)×80ms + i×STAGGER
   * kapanış min(160ms + (toplam−i)×STAGGER, 240ms), gecikmesiz
   * Geçişte: yeni liste kademesiz, kısa sürede gelir
   */
  const itemStyle = (
    isActive: boolean,
    i: number,
    total: number,
    group: number,
  ) => {
    const t = isActive
      ? switching || itemSwitching
        ? `${SWITCH_DURATION * 2}ms ${APPLE_EASE} ${SWITCH_DURATION}ms`
        : `320ms ${APPLE_EASE} ${GROUP_DELAY * (group + 1) + i * STAGGER}ms`
      : `${Math.min(160 + (total - i) * STAGGER, 240)}ms ${APPLE_EASE} 0ms`;
    return {
      opacity: isActive ? 1 : 0,
      // Menü açıkken bekleyen listeler de yerinde durur; kayma sadece kapalıdan açılışta
      transform: isActive || open ? "translateY(0)" : "translateY(-8px)",
      transition: `opacity ${t}, transform ${t}`,
    };
  };

  return (
    <div
      // Ülke paneli açıkken (html[data-overlay]) header çekilir
      className="relative z-50 transition-opacity duration-200 [[data-overlay]_&]:pointer-events-none [[data-overlay]_&]:opacity-0"
      style={{ height: BAR_HEIGHT }}
    >
      {/* Arka plan blur: açılış bitmeye yakın başlar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          // Performans: blur sabit, sadece opacity animasyonu (Safari backdrop-filter geçişinde takılıyor)
          backgroundColor: "var(--scrim)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          opacity: open ? 1 : 0,
          transition: instant ? "none" : `opacity ${duration}ms ${APPLE_EASE} ${open ? blurDelay : 0}ms`,
        }}
      />

      <header
        onMouseLeave={() => hide()}
        onClick={onHeaderClick}
        data-tinted={tinted || undefined}
        className="fixed inset-x-0 top-0 overflow-hidden"
        style={{
          height,
          // Apple globalnav: kapalıyken yarı saydam + blur, açıkken opak; hero üstünde şeffaf
          backgroundColor: tinted
            ? "transparent"
            : open
              ? "var(--surface-2)"
              : "color-mix(in srgb, var(--surface-2) 80%, transparent)",
          backdropFilter: blurOff || tinted ? "none" : "saturate(180%) blur(20px)",
          WebkitBackdropFilter: blurOff || tinted ? "none" : "saturate(180%) blur(20px)",
          transition: instant
            ? "none"
            : [
                switching || itemSwitching
                  ? `height ${SWITCH_DURATION}ms ${APPLE_EASE}`
                  : `height ${duration}ms ${APPLE_EASE} ${open ? 0 : CLOSE_DELAY}ms`,
                `background-color 240ms ${APPLE_EASE}`,
              ].join(", "),
        }}
      >
        {/* Üst şerit */}
        <div
          className="flex w-full items-center justify-center gap-9 px-5"
          style={{ height: BAR_HEIGHT }}
        >
          <Link href="/" aria-label="VARL" className="flex items-center">
            <Logo />
          </Link>
          <nav className="flex items-center gap-8">
            {menu.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                onMouseEnter={() => show(m.href)}
                className="relative text-[13px] font-normal text-[#414143] dark:text-text-secondary transition-colors duration-[240ms] [-webkit-text-stroke:0.1px_currentColor] [[data-tinted]_&]:text-white"
              >
                {m.label}
                {/* Menüsü açıkken yanında beliren ok; yerleşimi kaydırmaz */}
                <CaretDown
                  size={8}
                  weight="bold"
                  aria-hidden="true"
                  className="absolute top-1/2 -right-3"
                  style={{
                    opacity: active === m.href ? 1 : 0,
                    transform: `translateY(-50%) translateY(${active === m.href ? 0 : -3}px)`,
                    transition: `opacity 200ms ${APPLE_EASE}, transform 200ms ${APPLE_EASE}`,
                  }}
                />
              </Link>
            ))}
            <button
              type="button"
              aria-label="Ara"
              onClick={() => (isSearch ? hide() : show(SEARCH))}
              onMouseEnter={() => {
                if (open && !isSearch) hide();
              }}
              className="flex cursor-pointer items-center text-text-secondary transition-colors duration-[240ms] [[data-tinted]_&]:text-white"
            >
              <SearchIcon size={16} strokeWidth={1.5} handleEnd={14.3} />
            </button>
          </nav>
        </div>

        {/* Açılan panel: tüm menüler üst üste, aktif olan görünür */}
        {menu.map((m) => {
          const isActive = m.href === active;
          const sections = sectionsFor(m, isActive ? hoveredItem : null);
          return (
            <div
              key={m.href}
              aria-hidden={!isActive}
              // Footer ile aynı konteyner (max-w 1040 + px-8) → sol boşluklar hizalı
              className="absolute inset-x-0 mx-auto flex w-full max-w-[1040px] gap-32 px-8"
              style={{
                top: BAR_HEIGHT,
                paddingTop: PANEL_PAD_TOP,
                paddingBottom: PANEL_PAD_BOTTOM,
                pointerEvents: isActive ? "auto" : "none",
              }}
            >
              {/* Sol: ana bağlantılar */}
              <ul className="flex flex-col">
                <li
                  className="text-[12px] text-text-tertiary"
                  style={{
                    height: HEADING_HEIGHT,
                    ...itemStyle(isActive, 0, m.items.length + 1, 0),
                  }}
                >
                  Explore {m.label}
                </li>
                {m.items.map((item, i) => (
                  <li
                    key={item}
                    onMouseEnter={
                      m.perItem
                        ? () => {
                            if (item !== selectedKey(m)) {
                              setItemSwitching(true);
                              setHoveredItem(item);
                            }
                          }
                        : undefined
                    }
                    style={{
                      height: ITEM_HEIGHT,
                      ...itemStyle(isActive, i + 1, m.items.length + 1, 0),
                    }}
                  >
                    <Link
                      href={menuItemHref(m.href, item)}
                      tabIndex={isActive ? 0 : -1}
                      className="group relative text-[28px] font-medium tracking-[-0.02em] text-text-strong"
                    >
                      {item}
                      <HoverArrow size={18} />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Sağ: küçük bölümler (1 veya 2 sütun) */}
              {m.perItem ? (
                // Work: tüm alt bölümler üst üste, seçili olan görünür → geçişte eskisi söner, yenisi belirir
                <div className="relative">
                  {Object.entries(m.perItem).map(([key, items]) => {
                    const visible = isActive && key === selectedKey(m);
                    return (
                      <ul
                        key={key}
                        aria-hidden={!visible}
                        className="absolute top-0 left-0 flex flex-col whitespace-nowrap"
                        style={{ pointerEvents: visible ? "auto" : "none" }}
                      >
                        <SideColumn
                          title={`More from ${key}`}
                          base={`${m.href}/${slug(key)}`}
                          items={items}
                          visible={visible}
                          group={1}
                          itemStyle={itemStyle}
                        />
                      </ul>
                    );
                  })}
                </div>
              ) : (
                sections.map((s, g) => (
                  <ul key={s.title} className="flex flex-col">
                    <SideColumn
                      title={s.title}
                      base={s.base}
                      items={s.items}
                      visible={isActive}
                      group={g + 1}
                      itemStyle={itemStyle}
                    />
                  </ul>
                ))
              )}
            </div>
          );
        })}

        {/* Arama paneli */}
        <div
          aria-hidden={!isSearch}
          className="absolute inset-x-0 flex justify-center px-5"
          style={{
            top: BAR_HEIGHT,
            paddingTop: PANEL_PAD_TOP,
            paddingBottom: PANEL_PAD_BOTTOM,
            pointerEvents: isSearch ? "auto" : "none",
            opacity: isSearch ? 1 : 0,
            transform: isSearch || open ? "translateY(0)" : "translateY(-8px)",
            transition: isSearch
              ? switching
                ? `opacity ${SWITCH_DURATION * 2}ms ${APPLE_EASE} ${SWITCH_DURATION}ms`
                : `opacity 320ms ${APPLE_EASE} 80ms, transform 320ms ${APPLE_EASE} 80ms`
              : `opacity 200ms ${APPLE_EASE}, transform 200ms ${APPLE_EASE}`,
          }}
        >
          <div className="w-full max-w-[720px]">
            {/* Işıma: negatif z-index + pseudo yerine ayrı katman (Safari'de blur'u kırpıyordu) */}
            <div className="relative isolate">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1.5 rounded-2xl opacity-80 blur-xl saturate-125 [background:linear-gradient(90deg,var(--blue),var(--teal),var(--green),var(--amber),var(--red),var(--brown),var(--slate))]"
                style={{ transform: "translateZ(0)" }}
              />
              <label
                className="relative z-10 flex w-full items-center gap-4 rounded-xl bg-[color-mix(in_srgb,var(--text)_5%,var(--surface-2))] px-5 text-text-tertiary"
                style={{ height: SEARCH_BOX_HEIGHT }}
              >
                <SearchIcon size={18} strokeWidth={1.5} />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search VARL"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && results?.[0]) go(results[0].href);
                  }}
                  tabIndex={isSearch ? 0 : -1}
                  className="w-full bg-transparent text-[20px] font-normal text-text outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Temizle"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus({ preventScroll: true });
                    }}
                    className="flex cursor-pointer items-center text-text-tertiary"
                  >
                    <X size={16} weight="light" />
                  </button>
                )}
              </label>
            </div>

            <p
              key={results ? "results" : "quick"}
              className="flex animate-[fade-up_240ms_cubic-bezier(0.4,0,0.6,1)_both] items-end text-[12px] text-text-tertiary"
              style={{ height: HEADING_HEIGHT, marginTop: QUICK_LINKS_GAP }}
            >
              {results ? "Results" : "Quick Links"}
            </p>
            {/* key=query → her yazımda liste yeniden kurulur ve öğeler kademeli gelir */}
            <ul key={query.trim()} className="flex flex-col">
              {results && results.length === 0 && (
                <li
                  className="flex items-center text-[15px] text-text-tertiary"
                  style={{ height: QUICK_ITEM_HEIGHT }}
                >
                  No results for “{query.trim()}”
                </li>
              )}
              {(
                results ??
                quickLinks.map((q) => ({ ...q, path: [] as string[] }))
              ).map((q, i) => (
                <li
                  key={q.href}
                  className="flex animate-[fade-up_240ms_cubic-bezier(0.4,0,0.6,1)_both] items-center"
                  style={{
                    height: QUICK_ITEM_HEIGHT,
                    animationDelay: `${i * 25}ms`,
                  }}
                >
                  <Link
                    href={q.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(q.href);
                    }}
                    tabIndex={isSearch ? 0 : -1}
                    className="group flex items-center gap-2.5 text-[15px] text-text"
                  >
                    <ArrowRight
                      size={13}
                      weight="regular"
                      className="text-text-tertiary transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-1"
                    />
                    {q.label}
                    {q.path.length > 0 && (
                      <span className="text-[12px] text-text-tertiary">
                        {q.path.join(" · ")}
                      </span>
                    )}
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
