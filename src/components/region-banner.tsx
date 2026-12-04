"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CaretDown, Check, X } from "@phosphor-icons/react";
import { continents, type Region } from "@/components/regions";
import SearchIcon from "@/components/icons/search";

const APPLE_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const BAR = 84; // header'ın iki katı
const ROW = 36; // sonuç satırı
const MAX_RESULTS = 5;
// Kutular: her iki temada da şeritten bir ton daha gri
const BOX_BG = "color-mix(in srgb, var(--text) 3%, var(--surface-2))";

const all: Region[] = continents.flatMap((c) => c.regions);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function RegionBanner({ current = "United States" }: { current?: string }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);

  // Çarpı: şerit aşağı kayar, body'nin alt boşluğu kalkar
  const dismiss = () => {
    setOpen(false);
    setDismissed(true);
    document.body.style.paddingBottom = "0";
  };
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Region | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sayfa gelince alttan kayarak açılır
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return [];
    return all
      .filter((r) => norm(r.name).includes(q) || norm(r.lang).includes(q))
      .sort((a, b) => Number(!norm(a.name).startsWith(q)) - Number(!norm(b.name).startsWith(q)))
      .slice(0, MAX_RESULTS);
  }, [query]);

  const label = selected ? `${selected.name} (${selected.lang})` : current;
  // Yukarı açılan kutu: arama satırı + varsa sonuçlar
  const popHeight = open ? 48 + (results.length ? results.length * ROW + 12 : 0) : 0;

  const pick = (r: Region) => {
    setSelected(r);
    setQuery("");
    setOpen(false);
  };

  const go = () => {
    const target = selected ?? all.find((r) => r.name === current);
    if (!target) return;
    setOpen(false);
    router.push(`/choose-country-region/${target.code}`);
  };

  return (
    <aside
      aria-label="Country or region"
      className="fixed inset-x-0 bottom-0 z-30 text-[13px]"
      style={{
        height: BAR,
        transform: mounted && !dismissed ? "translateY(0)" : "translateY(100%)",
        backgroundColor: "color-mix(in srgb, var(--text) 6%, var(--surface-2))",
        backdropFilter: "saturate(180%) blur(20px)",
        WebkitBackdropFilter: "saturate(180%) blur(20px)",
        transition: `transform 480ms ${APPLE_EASE}`,
      }}
    >
      <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between gap-10 px-8">
        <p className="max-w-[620px] text-[12px] font-[350] leading-snug text-text-secondary">
          Programs, technologies, and research access vary by country and region, reflecting local
          regulations, clinical and biosafety requirements, and infrastructure partnerships. Choose your
          location to see what is available where you are.
        </p>

        <div className="flex shrink-0 items-center gap-3">
          {/* Ülke kutusu + üstüne bitişik açılan arama (tek kutu gibi) */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="flex h-12 w-[300px] cursor-pointer items-center justify-between px-4 text-[14px] text-text-secondary"
              style={{
                backgroundColor: BOX_BG,
                borderRadius: open ? "0 0 12px 12px" : "12px",
                transition: `border-radius 200ms ${APPLE_EASE}`,
              }}
            >
              {label}
              <CaretDown
                size={14}
                weight="bold"
                className="text-text-tertiary"
                style={{ transform: open ? "rotate(180deg)" : "none", transition: `transform 240ms ${APPLE_EASE}` }}
              />
            </button>

            <div
              aria-hidden={!open}
              className="absolute inset-x-0 bottom-full overflow-hidden rounded-t-xl text-text"
              style={{
                height: popHeight,
                backgroundColor: BOX_BG,
                // Kutuyla arasında ince ayırıcı
                boxShadow: "inset 0 -1px 0 color-mix(in srgb, var(--text) 10%, transparent)",
                opacity: open ? 1 : 0,
                transition: `height 320ms ${APPLE_EASE}, opacity 200ms ${APPLE_EASE}`,
              }}
            >
              {/* İçerik alt kenara bağlı: sonuçlar üstte, arama kutuya yakın */}
              <div className="absolute inset-x-0 bottom-0">
                {results.length > 0 && (
                  <ul className="px-1.5 pt-1.5">
                    {results.map((r) => {
                      const isSel = selected?.code === r.code;
                      return (
                        <li key={r.code} style={{ height: ROW }}>
                          <button
                            type="button"
                            onClick={() => pick(r)}
                            className="flex h-full w-full cursor-pointer items-center justify-between rounded-lg px-2.5 text-[14px] hover:bg-[color-mix(in_srgb,var(--text)_8%,transparent)]"
                          >
                            <span>
                              {r.name} <span className="text-text-tertiary">({r.lang})</span>
                            </span>
                            {isSel && <Check size={14} weight="bold" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <label className="flex h-12 items-center gap-3 px-4 text-text-tertiary">
                  <SearchIcon size={16} strokeWidth={1.6} />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setOpen(false);
                      // Enter sadece eşleşen bir sonuç varsa onu seçer; yoksa hiçbir şey yapmaz
                      if (e.key === "Enter" && results[0]) pick(results[0]);
                    }}
                    tabIndex={open ? 0 : -1}
                    placeholder="Choose your country or region"
                    className="h-full flex-1 bg-transparent text-[14px] outline-none text-text placeholder:text-text-tertiary"
                  />
                </label>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={go}
            className="flex h-12 cursor-pointer items-center gap-2 rounded-xl px-5 text-[14px] font-medium text-text-secondary"
            style={{ backgroundColor: BOX_BG }}
          >
            Continue
            <ArrowRight size={14} weight="bold" />
          </button>

          {/* Kapat */}
          <button
            type="button"
            aria-label="Kapat"
            onClick={dismiss}
            className="ml-1 flex h-12 w-8 cursor-pointer items-center justify-center text-text-tertiary"
          >
            <X size={16} weight="regular" />
          </button>
        </div>
      </div>
    </aside>
  );
}
