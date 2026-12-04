"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import type { Paper } from "./papers";
import PdfViewer from "./pdf-viewer";

// Filtre etiketleri (Apple Developer Documentation: filtre kutusunda etiketler, altında öneriler)
type Token = { kind: "field" | "sort" | "era"; value: string; label: string };
const SORTS: Token[] = [
  { kind: "sort", value: "newest", label: "Newest" },
  { kind: "sort", value: "oldest", label: "Oldest" },
];
const ERAS: (Token & { test: (y: number) => boolean })[] = [
  {
    kind: "era",
    value: "pre1950",
    label: "Before 1950",
    test: (y) => y < 1950,
  },
  {
    kind: "era",
    value: "1950s",
    label: "1950–1999",
    test: (y) => y >= 1950 && y < 2000,
  },
  {
    kind: "era",
    value: "2000s",
    label: "2000 and later",
    test: (y) => y >= 2000,
  },
];

// Filtre simgesi (SF Symbols "line.3.horizontal.decrease" mantığı): üç çizgi, aşağı doğru kısalır
function FilterGlyph() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="shrink-0 text-text-tertiary"
    >
      <path
        d="M3 5.5h14M5.5 10h9M8 14.5h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Yayın simgesi: köşesi kıvrık sayfa, içinde iki satır — Apple dokümantasyon listesindeki makale glifi gibi
function PaperGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="shrink-0 text-text-tertiary"
    >
      <path
        d="M4 2.5h6.5L14 6v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 2.5V6H14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M6 9.5h6M6 12h4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Yayın tarayıcısı (Apple Developer Documentation düzeni): solda filtre + düz liste, sağda okuyucu.
 * Filtre kutusuna basınca altında öneri etiketleri belirir; seçilenler kutunun içine etiket olarak girer.
 */
export default function PublicationsBrowser({ papers }: { papers: Paper[] }) {
  const [query, setQuery] = useState("");
  const [tokens, setTokens] = useState<Token[]>([]);
  const [focused, setFocused] = useState(false);
  // İlk açılışta listenin en üstündeki (alfabetik ilk) yayın açık gelir
  const [selected, setSelected] = useState<Paper | null>(
    () => [...papers].sort((a, b) => a.title.localeCompare(b.title))[0] ?? null,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // "/" filtreye odaklanır; Escape ve dışarı tıklama önerileri kapatır
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setFocused(false);
        inputRef.current?.blur();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setFocused(false);
    };
    // PDF iframe'ine tıklanınca pencere odağı kaybeder; mousedown gelmez, blur ile kapat
    const onBlur = () => setFocused(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const fieldTokens = useMemo<Token[]>(
    () =>
      [...new Set(papers.map((p) => p.field))]
        .sort()
        .map((f) => ({ kind: "field", value: f, label: f })),
    [papers],
  );
  const all = useMemo(() => [...fieldTokens, ...SORTS, ...ERAS], [fieldTokens]);

  const q = query.trim().toLowerCase();
  const has = (t: Token) =>
    tokens.some((x) => x.kind === t.kind && x.value === t.value);
  // Öneriler: henüz seçilmemiş, yazılana uyan etiketler (aynı türden sort/era yalnızca biri)
  const suggestions = all.filter(
    (t) =>
      !has(t) &&
      (!q || t.label.toLowerCase().includes(q)) &&
      !(t.kind !== "field" && tokens.some((x) => x.kind === t.kind)),
  );

  const add = (t: Token) => {
    setTokens((ts) => [...ts, t]);
    setQuery("");
    inputRef.current?.focus();
  };
  const remove = (t: Token) =>
    setTokens((ts) =>
      ts.filter((x) => !(x.kind === t.kind && x.value === t.value)),
    );

  const visible = useMemo(() => {
    const fields = tokens.filter((t) => t.kind === "field").map((t) => t.value);
    const era = ERAS.find((e) =>
      tokens.some((t) => t.kind === "era" && t.value === e.value),
    );
    const sort = tokens.find((t) => t.kind === "sort")?.value;
    const list = papers.filter(
      (p) =>
        (!q ||
          `${p.title} ${p.authors} ${p.field} ${p.venue} ${p.year}`
            .toLowerCase()
            .includes(q)) &&
        (fields.length === 0 || fields.includes(p.field)) &&
        (!era || era.test(p.year)),
    );
    return [...list].sort(
      sort === "newest"
        ? (a, b) => b.year - a.year
        : sort === "oldest"
          ? (a, b) => a.year - b.year
          : (a, b) => a.title.localeCompare(b.title),
    );
  }, [papers, q, tokens]);

  return (
    // Üst boşluk; sabit paneller aşağıda header yüksekliğini izler
    <div className="pt-[42px]">
      <div className="flex items-start border-t border-border-subtle">
        {/* En solda boş dikey şerit */}
        <div
          aria-hidden="true"
          className="sticky top-[52px] h-[calc(100vh-52px)] w-[56px] shrink-0 border-r border-border"
        />
        {/* Kenar çubuğu */}
        <aside className="sticky top-[52px] flex h-[calc(100vh-52px)] w-[560px] shrink-0 flex-col border-r border-border bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#1d1d1f]">
          <div ref={boxRef} className="px-10 pt-10 pb-5">
            <div className="flex items-start gap-2.5">
              {/* Filtre alanı (Apple Developer Documentation): tek yuvarlatılmış kutu; odaklanınca içinde, giriş
                  satırının üstünde gri etiket önerileri; seçilenler giriş satırında mavi etiket olur */}
              <div
                className={`flex-1 rounded-none border transition-[border-color,box-shadow] duration-150 ${
                  focused
                    ? "border-blue shadow-[0_0_0_4px_color-mix(in_srgb,var(--blue)_25%,transparent)]"
                    : "border-border"
                }`}
              >
                {focused && suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-border-subtle px-4 pt-3 pb-2.5">
                    {suggestions.map((t) => (
                      <button
                        key={t.kind + t.value}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => add(t)}
                        className="h-[28px] px-1 text-[13px] font-medium text-text-secondary transition-colors duration-150 hover:text-text-strong"
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}
                <label className="flex min-h-[50px] flex-wrap items-center gap-2 px-4 py-2 text-[16px]">
                  <FilterGlyph />
                  {tokens.map((t) => (
                    <button
                      key={t.kind + t.value}
                      type="button"
                      onClick={() => remove(t)}
                      title={`Remove ${t.label}`}
                      className="group/tag inline-flex h-[28px] items-center gap-1 px-1 text-[13px] font-medium text-blue"
                    >
                      {t.label}
                      <X
                        size={10}
                        weight="bold"
                        aria-hidden="true"
                        className="opacity-0 transition-opacity duration-150 group-hover/tag:opacity-100"
                      />
                    </button>
                  ))}
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={(e) => {
                      // Odak kutunun dışına çıkarsa kapat (etiket butonları mousedown'ı engellediği için odak kalır)
                      if (!boxRef.current?.contains(e.relatedTarget as Node))
                        setFocused(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !query && tokens.length)
                        setTokens((ts) => ts.slice(0, -1));
                      if (e.key === "Enter" && suggestions.length && q)
                        add(suggestions[0]);
                    }}
                    placeholder={tokens.length ? "" : "Filter"}
                    aria-label="Filter publications"
                    className="min-w-[60px] flex-1 bg-transparent text-text-strong outline-none placeholder:text-text-tertiary"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Liste: düz, alfabetik (veya seçilen sıraya göre) */}
          <nav
            aria-label="Publications"
            className="flex-1 overflow-y-auto px-6 pt-4 pb-12"
          >
            {visible.length === 0 && (
              <p className="px-2 pt-2 text-[13px] text-text-tertiary">
                No results.
              </p>
            )}
            <ul>
              {visible.map((p) => {
                const active = selected?.slug === p.slug;
                return (
                  <li key={p.slug}>
                    <button
                      type="button"
                      onClick={() => setSelected(p)}
                      aria-current={active ? "page" : undefined}
                      title={`${p.title} — ${p.authors}, ${p.year}`}
                      className={`flex w-full items-center gap-4 rounded-none px-5 py-[10px] text-left text-[16px] leading-snug transition-colors duration-150 ${
                        active
                          ? "bg-[#e2e2e7] text-text-strong [[data-theme=dark]_&]:bg-[#333336]"
                          : "text-text hover:bg-[color-mix(in_srgb,var(--blue)_10%,transparent)]"
                      }`}
                    >
                      <PaperGlyph />
                      <span className="truncate">{p.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Okuyucu ya da sade boş durum */}
        <section className="h-[calc(100vh-52px)] min-w-0 flex-1">
          {selected ? (
            <PdfViewer
              key={selected.slug}
              src={`/papers/${selected.slug}.pdf`}
              title={selected.title}
              fileName={`${selected.slug}.pdf`}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-16 text-center">
              {/* Karşılama görseli: yumuşak grilerle üst üste binen sayfalar (kendi çizimimiz) */}
              <svg
                width="200"
                height="168"
                viewBox="0 0 200 168"
                aria-hidden="true"
                className="mb-10"
              >
                {/* Arkadan öne: koyu griden açığa; her sayfada ince kenar çizgisi, beyaz zeminde de okunur */}
                <g transform="rotate(-8 74 92)">
                  <rect
                    x="20"
                    y="24"
                    width="108"
                    height="136"
                    rx="12"
                    className="fill-[#d8d8dc] stroke-[#c6c6cb] [[data-theme=dark]_&]:fill-[#222224] [[data-theme=dark]_&]:stroke-[#333336]"
                  />
                </g>
                <g transform="rotate(-2 100 84)">
                  <rect
                    x="46"
                    y="16"
                    width="108"
                    height="136"
                    rx="12"
                    className="fill-[#e6e6e9] stroke-[#d2d2d7] [[data-theme=dark]_&]:fill-[#2c2c2e] [[data-theme=dark]_&]:stroke-[#3f3f43]"
                  />
                </g>
                <g transform="rotate(5 126 76)">
                  <rect
                    x="72"
                    y="8"
                    width="108"
                    height="136"
                    rx="12"
                    className="fill-[#f5f5f7] stroke-[#d2d2d7] [[data-theme=dark]_&]:fill-[#3a3a3c] [[data-theme=dark]_&]:stroke-[#4a4a4e]"
                  />
                  <path
                    d="M92 44h68M92 64h68M92 84h48M92 104h60"
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="stroke-[#c6c6cb] [[data-theme=dark]_&]:stroke-[#6a6a6e]"
                  />
                </g>
              </svg>
              <h1 className="text-[40px] font-semibold leading-[1.05] tracking-[-0.03em] text-text-strong">
                Welcome to VARL Publications.
              </h1>
              <p className="mt-4 max-w-[480px] text-[15px] leading-snug text-text-secondary">
                Papers, reports, and reference texts from across our research,
                each one here in full and ready to read.
              </p>
              <p className="mt-8 text-[15px] text-text-tertiary">
                Choose a publication from the list, or press{" "}
                <kbd className="rounded-[5px] border border-border px-1.5 font-sans text-[13px]">
                  /
                </kbd>{" "}
                to filter by field, year, or title.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
