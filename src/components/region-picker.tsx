"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { X } from "@phosphor-icons/react";
import { continents, type Region } from "@/components/regions";
import SearchIcon from "@/components/icons/search";

const allRegions: Region[] = continents.flatMap((c) => c.regions);
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Header ile aynı hareket dili
const APPLE_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const OPEN_HEIGHT = "78vh";
const DURATION = 480; // Apple: clamp(240, h/2, 480) → bu yükseklikte üst sınır
const GROUP_DELAY = 80;

export default function RegionPicker({
  current = "United States",
}: {
  current?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Arama: boşsa kıta listesi, doluysa eşleşen ülkeler (isim veya dil)
  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return null;
    return allRegions
      .filter((r) => norm(r.name).includes(q) || norm(r.lang).includes(q))
      .sort(
        (a, b) =>
          Number(!norm(a.name).startsWith(q)) -
          Number(!norm(b.name).startsWith(q)),
      );
  }, [query]);

  // Kapanınca aramayı da sıfırla
  const close = () => {
    setOpen(false);
    setQuery("");
  };

  // Esc ile kapat, açıkken sayfa kaymasın
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setQuery("");
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Header'a "çekil" sinyali (header CSS ile gizlenir)
    document.documentElement.dataset.overlay = "true";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      delete document.documentElement.dataset.overlay;
    };
  }, [open]);

  const blurDelay = Math.round(DURATION * 0.7);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer text-blue underline underline-offset-2"
      >
        {current}
      </button>

      {/* Arka plan blur (header ile aynı). Performans: blur sabit, sadece opacity animasyonu
          (Safari'de backdrop-filter'ı animasyonlamak çok pahalı) */}
      <div
        aria-hidden="true"
        onClick={() => close()}
        className="fixed inset-0 z-40"
        style={{
          pointerEvents: open ? "auto" : "none",
          backgroundColor: "var(--scrim)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          opacity: open ? 1 : 0,
          transition: `opacity ${DURATION}ms ${APPLE_EASE} ${open ? blurDelay : 0}ms`,
        }}
      />

      {/* Panel: alttan yukarı kayar. Performans: height yerine transform (compositor'da çalışır) */}
      <section
        aria-label="Choose your country or region"
        aria-hidden={!open}
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col bg-surface-2"
        style={{
          height: OPEN_HEIGHT,
          transform: open ? "translateY(0)" : "translateY(100%)",
          transition: `transform ${DURATION}ms ${APPLE_EASE} ${open ? 0 : 120}ms`,
          willChange: "transform",
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Köşede çarpı */}
          <button
            type="button"
            aria-label="Kapat"
            onClick={() => close()}
            tabIndex={open ? 0 : -1}
            className="absolute top-6 right-6 flex cursor-pointer items-center text-text-tertiary"
          >
            <X size={20} weight="light" />
          </button>

          {/* Sabit başlık; üzerinde tekerlek çevrilince liste kayar */}
          <div
            className="mx-auto w-full max-w-[1040px] px-8 pt-14 pb-10 text-center"
            style={fade(open, 40)}
            onWheel={(e) => scrollRef.current?.scrollBy({ top: e.deltaY })}
          >
            <h2 className="text-[40px] font-semibold tracking-[-0.03em] text-text-strong">
              Built for everyone. Tailored to where you are.
            </h2>
            <p className="mx-auto mt-3 max-w-[600px] text-[15px] leading-relaxed text-text-secondary">
              Programs, technologies, and research access vary by country and
              region, reflecting local regulations, clinical and biosafety
              requirements, and infrastructure partnerships. Choose your
              location to see what is available where you are.
            </p>

            {/* Doğrudan ülke arama */}
            <label
              className="mx-auto mt-7 flex h-12 w-full max-w-[420px] items-center gap-3 rounded-xl px-4 text-text-tertiary"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--text) 5%, var(--surface-2))",
              }}
            >
              <SearchIcon size={16} strokeWidth={1.6} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                tabIndex={open ? 0 : -1}
                placeholder="Choose your country or region"
                className="h-full flex-1 bg-transparent text-left text-[14px] text-text outline-none placeholder:text-text-tertiary"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Temizle"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  className="flex cursor-pointer items-center"
                >
                  <X size={14} weight="light" />
                </button>
              )}
            </label>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1040px] px-8 pb-16">
              {results ? (
                <div>
                  <h3 className="mb-5 text-center text-[28px] font-medium tracking-[-0.02em] text-text-strong">
                    {results.length ? "Results" : "No results"}
                  </h3>
                  <p className="mx-auto mb-8 max-w-[560px] text-center text-[14px] leading-relaxed text-text-secondary">
                    {results.length ? (
                      <>
                        Select your country or region to see the programs,
                        technologies, and research access available where you
                        are. Can&apos;t find it? Use the{" "}
                        <Link
                          href="/choose-country-region/global"
                          className="text-blue"
                          onClick={close}
                        >
                          global site
                        </Link>
                        .
                      </>
                    ) : (
                      <>
                        VARL doesn&apos;t have a site for that country or
                        region yet. The global site is available in English and
                        reflects programs and access that apply where no local
                        site exists.{" "}
                        <Link
                          href="/choose-country-region/global"
                          className="text-blue"
                          onClick={close}
                        >
                          Continue to the global site
                        </Link>
                        .
                      </>
                    )}
                  </p>
                  {results.length === 0 && (
                    /* Noktalı dünya haritası (public/world-dots.svg, maske → tema rengi) */
                    <span
                      aria-hidden="true"
                      className="mx-auto mt-12 block aspect-[2/1] w-full max-w-[640px] bg-text-secondary opacity-50"
                      style={{
                        maskImage: "url(/world-dots.svg)",
                        WebkitMaskImage: "url(/world-dots.svg)",
                        maskSize: "contain",
                        WebkitMaskSize: "contain",
                        maskRepeat: "no-repeat",
                        WebkitMaskRepeat: "no-repeat",
                        maskPosition: "center",
                        WebkitMaskPosition: "center",
                      }}
                    />
                  )}
                  <ul className="flex flex-wrap justify-center gap-x-10 gap-y-2.5 text-center text-[15px]">
                    {results.map((rg) => (
                      <li key={rg.code}>
                        <Link
                          href={`/choose-country-region/${rg.code}`}
                          className="text-blue"
                          onClick={() => close()}
                        >
                          {rg.name}{" "}
                          <span className="text-text-tertiary">
                            ({rg.lang})
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                continents.map((c, g) => (
                  /* Performans: ~200 ayrı öğe yerine kıta bloğu başına tek fade */
                  <div
                    key={c.title}
                    className="pt-12 first:pt-0"
                    style={fade(open, GROUP_DELAY * (g + 1))}
                  >
                    <h3 className="mb-5 text-center text-[28px] font-medium tracking-[-0.02em] text-text-strong">
                      {c.title}
                    </h3>
                    <ul className="grid grid-cols-4 gap-x-6 gap-y-2.5 text-center text-[15px]">
                      {c.regions.map((rg) => (
                        <li key={rg.code}>
                          <Link
                            href={`/choose-country-region/${rg.code}`}
                            tabIndex={open ? 0 : -1}
                            className="text-blue"
                            onClick={() => close()}
                          >
                            {rg.name}{" "}
                            <span className="text-text-tertiary">
                              ({rg.lang})
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** Panel zaten kayarak geliyor; öğeler sadece kademeli solup gelir */
function fade(open: boolean, delay: number) {
  return {
    opacity: open ? 1 : 0,
    transition: open
      ? `opacity 320ms ${APPLE_EASE} ${delay}ms`
      : `opacity 160ms ${APPLE_EASE}`,
  };
}
