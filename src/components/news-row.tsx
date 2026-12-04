"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Article,
  CaretLeft,
  CaretRight,
  Carrot,
  Database,
  Flask,
  Handshake,
  Heart,
  PintGlass,
  ShieldCheck,
  type Icon,
} from "@phosphor-icons/react";

type Item = {
  tag: string;
  title: string;
  date: string;
  kind: string;
  area: string;
  lang: string;
  href: string;
  /** Üst paneldeki simge: haber Work alanına giriyorsa o alanın simgesi (Heart, PintGlass, Carrot...), değilse konuya uygun simge */
  icon: Icon;
};

/** Gümüş simge: soldan sağa hafif gri gradyan (açık → koyu); Phosphor svg'si children kabul eder, fill gradyana bağlanır */
function SilverIcon({ icon: Glyph, id }: { icon: Icon; id: string }) {
  const gid = `silver-${id}`;
  return (
    <Glyph
      weight="fill"
      size={80}
      color={`url(#${gid})`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f4f4f6" />
          <stop offset="0.5" stopColor="#d2d2d7" />
          <stop offset="1" stopColor="#a9a9b0" />
        </linearGradient>
      </defs>
    </Glyph>
  );
}

const items: Item[] = [
  {
    tag: "Press Release",
    title: "VARL opens regenerative biology facility in Boston",
    date: "September 3, 2026",
    kind: "Announcement",
    area: "Human, Boston",
    lang: "English",
    href: "/newsroom/regenerative-biology-facility-boston",
    icon: Heart,
  },
  {
    tag: "Update",
    title: "Water program expands to three new regions",
    date: "August 28, 2026",
    kind: "Program update",
    area: "Water, Worldwide",
    lang: "English",
    href: "/newsroom/water-program-expands",
    icon: PintGlass,
  },
  {
    tag: "Research",
    title: "New model predicts tissue repair outcomes before treatment",
    date: "August 21, 2026",
    kind: "Research note",
    area: "Research Programs",
    lang: "English",
    href: "/newsroom/tissue-repair-model",
    icon: Flask,
  },
  {
    tag: "Statement",
    title: "Statement on the updated biosafety oversight framework",
    date: "August 14, 2026",
    kind: "Statement",
    area: "Governance",
    lang: "English",
    href: "/newsroom/biosafety-oversight-statement",
    icon: ShieldCheck,
  },
  {
    tag: "Press Release",
    title: "VARL and public health agencies sign data-sharing agreement",
    date: "August 7, 2026",
    kind: "Announcement",
    area: "Government, Americas",
    lang: "English",
    href: "/newsroom/public-health-data-agreement",
    icon: Handshake,
  },
  {
    tag: "Update",
    title: "Food systems pilot reports first harvest",
    date: "July 30, 2026",
    kind: "Program update",
    area: "Food, Anatolia",
    lang: "English, Türkçe",
    href: "/newsroom/food-pilot-first-harvest",
    icon: Carrot,
  },
  {
    tag: "Research",
    title: "Open dataset: an atlas of cellular communication",
    date: "July 22, 2026",
    kind: "Open Research",
    area: "Models & Data",
    lang: "English",
    href: "/newsroom/cellular-communication-atlas",
    icon: Database,
  },
];

const GAP = 16;
// Sunumlar (Watch the latest) ile aynı hiza: o bölümün iç genişliği 1040 − 2×32 = 976; dar ekranda 48px kenar boşluğu
const INNER = "min(976px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";

// title: bölüm başlığı. cards="grey": kartlar açık gri (beyaz zeminli sayfalar için); varsayılan beyaz
export default function NewsRow({
  title = "Latest from the Newsroom",
  cards = "white",
  icon,
}: {
  title?: string;
  cards?: "white" | "grey";
  icon?: React.ReactNode;
} = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Oklar: tek kart ilerle/geri
  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (card)
      el.scrollBy({ left: dir * (card.offsetWidth + GAP), behavior: "smooth" });
  };

  const arrow =
    "flex h-10 w-10 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-text transition-opacity duration-200 disabled:cursor-default disabled:opacity-35 enabled:cursor-pointer enabled:hover:bg-[color-mix(in_srgb,var(--text)_13%,transparent)]";

  return (
    <section aria-labelledby="newsroom-heading" className="mt-16">
      {icon && (
        <div className="mb-5" style={{ paddingInline: SIDE }}>
          {icon}
        </div>
      )}
      <h2
        id="newsroom-heading"
        className="text-[28px] font-semibold tracking-[-0.02em] text-text-strong"
        style={{ paddingInline: SIDE }}
      >
        {title}
      </h2>

      <div
        ref={ref}
        className="mt-6 flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        // Kaydırıcı tam ekran genişliğinde: kartlar iki yanda da kenara kadar akar; ilk kart slaytla hizalı başlar
        style={{
          gap: GAP,
          scrollSnapType: "x mandatory",
          paddingInline: SIDE,
          scrollPaddingLeft: SIDE,
          paddingBlock: 24,
          marginTop: 0,
          marginBottom: -24,
        }}
      >
        {items.map((it, idx) => (
          <div
            key={it.href}
            className="relative isolate shrink-0"
            // Research "More from" kartıyla aynı ölçü: 312px; yükseklik satırdaki en uzun karta eşitlenir (flex stretch)
            style={{ width: 312, scrollSnapAlign: "start" }}
          >
            {/* Research "More from" kartı düzeni: üstte gri panelde gümüş simge, altta metin */}
            <Link
              href={it.href}
              className={`group relative z-10 flex h-full w-full flex-col overflow-hidden rounded-[20px] text-left ${
                cards === "grey"
                  ? "bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#262628]"
                  : "bg-white [[data-theme=dark]_&]:bg-[#161618]"
              }`}
            >
              <span className="flex h-[180px] shrink-0 items-center justify-center bg-[#ececee] [[data-theme=dark]_&]:bg-[#2c2c2e]">
                <SilverIcon icon={it.icon} id={String(idx)} />
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="line-clamp-3 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-text-strong">
                  {it.title}
                </span>
                <span className="mt-2 text-[15px] leading-snug text-text-secondary">
                  {it.date} · {it.kind}
                </span>
                <span className="mt-1 mb-8 text-[13px] leading-snug text-text-tertiary">
                  {it.area} · {it.lang}
                </span>
                {/* Alt satır: Research kartlarındaki gibi ayırıcı çizgi + simgeli mavi "oku" bağlantısı (kartın kendisi link) */}
                <span className="mt-auto flex items-center gap-1.5 border-t-2 border-black/10 pt-5 text-[14px] font-medium text-blue group-hover:underline [[data-theme=dark]_&]:border-white/10">
                  <Article size={16} weight="regular" aria-hidden="true" />
                  Read the story
                </span>
              </span>
            </Link>
          </div>
        ))}
      </div>

      {/* relative z-10: kaydırıcının negatif margin'le üstüne bindiği alt payı tıklamayı yutmasın */}
      <div
        className="relative z-10 mt-6 flex items-center justify-between"
        style={{ paddingInline: SIDE }}
      >
        {/* Çerçeveli pill: içi boş, hover'da mavi dolar (ana sayfadaki "Learn more" ile aynı ölçü) */}
        <Link
          href="/newsroom"
          className="rounded-full border border-[#315fcf] px-5 py-2.5 text-[14px] font-medium text-[#315fcf] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] hover:bg-[#315fcf]/85 hover:text-white"
          style={{ transitionTimingFunction: EASE }}
        >
          View all news
        </Link>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Previous"
            disabled={atStart}
            onClick={() => page(-1)}
            className={arrow}
          >
            <CaretLeft size={16} weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={atEnd}
            onClick={() => page(1)}
            className={arrow}
          >
            <CaretRight size={16} weight="bold" />
          </button>
        </div>
      </div>
    </section>
  );
}
