"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

// Newsroom kaydırıcısıyla aynı hiza
const GAP = 16;
const INNER = "min(1120px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const H = 520;

type Card = {
  key: string;
  wide: boolean;
  headline: string; // kart içindeki kısa başlık
  lead: string; // alttaki kalın giriş
  text: string; // alttaki açıklama
  typo?: boolean; // tipografik kart
  art?: ReactNode; // simge kartı
  image?: string; // fotoğraf kartı
};

/* ───── Tipografik kart (Why we exist). Apple Environment kuralı: simge yok, ifadenin kendisi görsel.
   Yukarıdan aşağıya derinleşen tek renk gradyan zemin; ortada büyük, sıkı takipli cümle; üstte küçük başlık. ───── */
const TYPE_BG = "linear-gradient(180deg, #2a9a58 0%, #1e7f48 100%)";
const TYPE_INK = "linear-gradient(180deg, #ffffff 0%, #b9f2d0 100%)";

/* ───── Simge kartı (Problems worth solving): doygun pembe zemin, SF ağırlığında beyaz nişangâh, arkada merkezden
   yayılan ince halkalar. ───── */
function Rings({
  cx,
  cy,
  size = 120,
}: {
  cx: number;
  cy: number;
  size?: number;
}) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full border-2 border-white opacity-0"
          style={{
            width: size,
            height: size,
            left: cx - size / 2,
            top: cy - size / 2,
            animationName: "ring-out",
            animationDuration: "7.5s",
            animationIterationCount: "infinite",
            animationDelay: `${i * 2.5}s`,
          }}
        />
      ))}
    </>
  );
}

function ScopeArt() {
  return (
    <span className="relative block h-[176px] w-[176px]">
      <Rings cx={88} cy={88} size={120} />
      <svg
        width="176"
        height="176"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        className="relative"
      >
        <circle cx="60" cy="60" r="38" />
        <path d="M60 8v14M60 98v14M8 60h14M98 60h14" />
        <circle cx="60" cy="60" r="8" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

const cards: Card[] = [
  {
    key: "why",
    wide: false,
    headline: "Limits aren’t final.",
    lead: "Why we exist.",
    text: "Some problems stay unsolved because everyone agreed they couldn’t be. VARL exists to take those on: the limits in medicine, energy, water, food, and how we live on this planet that we refuse to accept as the end of the story.",
    typo: true,
    image: "/photos/why.jpg",
  },
  {
    key: "believe",
    wide: true,
    headline: "More is possible.",
    lead: "What we believe.",
    text: "Today’s limits aren’t permanent. They’re the edge of what we understand so far. Look closely enough, measure carefully enough, and what seemed fixed begins to move.",
    image: "/photos/believe-2.jpg",
  },
  {
    key: "problems",
    wide: false,
    headline: "Big, hard, and worth it.",
    lead: "Problems worth solving.",
    text: "We choose problems that are large, difficult, and long. The kind that change what’s possible for millions of people once they’re solved, and stay solved. It’s what shapes our work in Human, Energy, Water, Food, Earth, and Space.",
    art: <ScopeArt />,
  },
  {
    key: "long-term",
    wide: true,
    headline: "Made to last decades.",
    lead: "Built for the long term.",
    text: "We’re not building for the next quarter. We’re building an institution that can carry a question across years, and sometimes decades, without losing its way.",
    image: "/photos/long-term.jpg",
  },
];

/**
 * Şirket değerleri: Apple çevre sayfasındaki kart sırası. İki dik simge kartı, iki geniş fotoğraf kartı;
 * her kartın altında kalın giriş + açıklama. Yatay kayar, altta sağda oklar.
 */
export default function ValuesRow() {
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

  // Oklar: sağ ok sıranın sonuna (son kart tamamen görünür), sol ok başa. Tarayıcının "smooth" kaydırması
  // Safari'de çok hızlı; bu yüzden kendi zamanlamamızla (Apple ease-in-out, ~1 sn) sürüyoruz
  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const from = el.scrollLeft;
    const to = dir === 1 ? el.scrollWidth - el.clientWidth : 0;
    const dist = to - from;
    if (Math.abs(dist) < 1) return;
    const dur = Math.min(1100, 600 + Math.abs(dist) * 0.35);
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease-in-out cubic
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      el.scrollLeft = from + dist * ease(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const arrow =
    "flex h-10 w-10 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-text transition-opacity duration-200 disabled:cursor-default disabled:opacity-35 enabled:cursor-pointer enabled:hover:bg-[color-mix(in_srgb,var(--text)_13%,transparent)]";

  return (
    <section
      aria-labelledby="purpose-heading"
      className="bg-[#f5f5f7] py-20 [[data-theme=dark]_&]:bg-[#1d1d1f]"
    >
      <h2
        id="purpose-heading"
        className="mb-10 text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong max-md:text-[32px]"
        style={{ paddingInline: SIDE }}
      >
        Purpose
      </h2>
      <div
        ref={ref}
        className="flex items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          gap: GAP,
          paddingLeft: SIDE,
          paddingRight: 24, // sonda kart sayfa kenarına yakın bitsin; büyük boşluk kalmasın
        }}
      >
        {cards.map((c) => (
          <article
            key={c.key}
            className="shrink-0"
            style={{ width: c.wide ? "min(720px, 84vw)" : "min(420px, 84vw)" }}
          >
            {/* Kart */}
            {c.typo ? (
              <div
                className="relative flex flex-col items-center overflow-hidden rounded-[28px] px-8 py-9 text-center text-white"
                style={{ height: `min(${H}px, 112vw)`, background: TYPE_BG }}
              >
                {/* Arka plan fotoğrafı */}
                {c.image && (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="420px"
                    className="object-cover"
                  />
                )}
                {c.image && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/15"
                  />
                )}
                <h3
                  className="relative flex flex-1 items-end text-[52px] font-semibold leading-[1.02] tracking-[-0.035em]"
                  style={{
                    backgroundImage: TYPE_INK,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {c.headline}
                </h3>
              </div>
            ) : c.art ? (
              <div
                className="relative flex flex-col items-center overflow-hidden rounded-[28px] text-center text-white"
                style={{ height: `min(${H}px, 112vw)`, background: "#ff2f6a" }}
              >
                <span aria-hidden="true" className="flex flex-1 items-center">
                  {c.art}
                </span>
                <h3
                  className="relative px-8 pb-9 text-[52px] font-semibold leading-[1.02] tracking-[-0.035em]"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, #ffffff 0%, #ffd3df 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {c.headline}
                </h3>
              </div>
            ) : (
              <div
                className="relative flex flex-col items-center justify-end overflow-hidden rounded-[28px] bg-[#c9c9ce] text-center text-white [[data-theme=dark]_&]:bg-[#3a3a3c]"
                style={{ height: `min(${H}px, 112vw)` }}
              >
                {c.image && (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="720px"
                    className="object-cover"
                  />
                )}
                {/* Yazı okunurluğu için alttan hafif karartma */}
                {c.image && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent"
                  />
                )}
                <h3 className="relative px-8 pb-10 text-[28px] font-semibold leading-tight tracking-[-0.02em]">
                  {c.headline}
                </h3>
              </div>
            )}
            {/* Alt metin: kalın giriş + açıklama */}
            <p className="mt-6 text-[15px] leading-snug text-text-secondary">
              <strong className="font-semibold text-text-strong">
                {c.lead}
              </strong>{" "}
              {c.text}
            </p>
          </article>
        ))}
      </div>

      {/* Alt satır: solda "Read our purpose" bağlantısı, sağda oklar (Newsroom ile aynı düzen) */}
      <div
        className="mt-10 flex items-center justify-between"
        style={{ paddingInline: SIDE }}
      >
        <Link
          href="/company/purpose"
          className="group flex items-center gap-1 text-[15px] font-medium tracking-[-0.01em] text-blue"
        >
          Read our purpose
          <ArrowUpRight
            size={14}
            weight="bold"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{ transitionTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)" }}
          />
        </Link>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={atStart}
            aria-label="Previous"
            className={arrow}
          >
            <CaretLeft size={16} weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={atEnd}
            aria-label="Next"
            className={arrow}
          >
            <CaretRight size={16} weight="bold" />
          </button>
        </div>
      </div>
    </section>
  );
}
