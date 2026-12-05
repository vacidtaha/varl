import type { ReactNode } from "react";
import Reveal from "@/components/reveal";
import styles from "./human.module.css";
import GrowingLifeCard from "./growing-life-card";

/**
 * "More days together" altındaki dört editoryal kart (Apple Environment düzeni): üstte tek renk, büyük köşeli
 * kart — ortada çizgisel bir sembol, altında bir cümle; kartın altında kalın girişli 2–4 satır açıklama.
 * Semboller aynı aileden: 240×240 kutu, 7px yuvarlak uçlu çizgi, dolgusuz; her kartın kendi zemin ve mürekkep rengi.
 */

type Card = {
  key: string;
  bg: string; // kart zemini
  ink: string; // çizim ve cümle rengi
  title: string; // kart içindeki cümle
  lead: string; // açıklamanın kalın girişi
  text: string; // açıklama
  art: (ink: string, bg: string) => ReactNode;
};

const STROKE = {
  fill: "none",
  strokeWidth: 8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const SIZE = 264; // sembol kutusu (px): kartın yaklaşık üçte ikisi

/* 1 — Hayat rapordan büyük: bir halka üzerinde dört gündelik an (plan, konuşma, büyüme, adım). Halka anları
   birbirine bağlar; ortadaki nokta kişi. Glifler büyük ve tek çizgi. */
function Moments(ink: string, bg: string) {
  const nodes = [
    { x: 58, y: 58 }, // sol üst: takvim (plan)
    { x: 182, y: 58 }, // sağ üst: konuşma balonu
    { x: 182, y: 182 }, // sağ alt: filiz (büyüme)
    { x: 58, y: 182 }, // sol alt: basamak (adım / bağımsızlık)
  ];
  return (
    <svg viewBox="0 0 240 240" width={SIZE} height={SIZE} aria-hidden="true">
      <g stroke={ink} {...STROKE}>
        <circle cx="120" cy="120" r="88" />
        <circle cx="120" cy="120" r="9" fill={ink} stroke="none" />
        {nodes.map((n, i) => (
          <g key={i} transform={`translate(${n.x} ${n.y})`}>
            <circle r="38" fill={bg} stroke="none" />
            <g transform="scale(1.22)">
              {i === 0 && (
                <>
                  <rect x="-20" y="-18" width="40" height="36" rx="7" />
                  <path d="M-20 -5 H20" />
                </>
              )}
              {i === 1 && (
                <path d="M-14 -18 H14 a8 8 0 0 1 8 8 V4 a8 8 0 0 1 -8 8 H-2 L-14 22 V12 a8 8 0 0 1 -8 -8 V-10 a8 8 0 0 1 8 -8 Z" />
              )}
              {i === 2 && (
                <>
                  <path d="M0 22 V-4" />
                  <path d="M0 -4 C-4 -20 -16 -24 -26 -22 C-24 -10 -14 -2 0 -4 Z" />
                  <path d="M0 8 C4 -8 16 -12 26 -10 C24 2 14 10 0 8 Z" />
                </>
              )}
              {i === 3 && <path d="M-24 20 H-8 V4 H8 V-12 H24" />}
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

/* 2 — Tanının arkasında biri var: dıştan sade bir insan formu, içinde katman katman çizgiler. Tek silüet,
   içi tek renk blok değil; herkesin kendi haritası. */
function Person(ink: string) {
  return (
    <svg viewBox="0 0 240 240" width={SIZE} height={SIZE} aria-hidden="true">
      <g stroke={ink} {...STROKE}>
        <circle cx="120" cy="52" r="30" />
        {/* Gövde: omuzlardan aşağı, kutunun altında biter */}
        <path d="M50 240 V166 C50 126 80 104 120 104 C160 104 190 126 190 166 V240" />
        {/* İç katmanlar */}
        <path d="M76 240 V178 C76 150 96 136 120 136 C144 136 164 150 164 178 V240" />
        <path d="M102 240 V190 C102 176 110 168 120 168 C130 168 138 176 138 190 V240" />
      </g>
    </svg>
  );
}

/* 3 — Ne mümkün olur: tek bir çekirdek noktadan üçe ayrılan akış; uçlarda zaman (saat), işlev (nabız), tedavi
   (kapsül). Araştırmanın baktığı üç sonuç. */
function Paths(ink: string, bg: string) {
  const ends = [
    { x: 190, y: 46 },
    { x: 190, y: 120 },
    { x: 190, y: 194 },
  ];
  return (
    <svg viewBox="0 0 240 240" width={SIZE} height={SIZE} aria-hidden="true">
      <g stroke={ink} {...STROKE}>
        <circle cx="34" cy="120" r="10" fill={ink} stroke="none" />
        <path d="M34 120 C90 120 110 46 190 46" />
        <path d="M34 120 H190" />
        <path d="M34 120 C90 120 110 194 190 194" />
        {ends.map((e, i) => (
          <g key={i} transform={`translate(${e.x} ${e.y})`}>
            <circle r="36" fill={bg} stroke="none" />
            <circle r="28" />
            {i === 0 && <path d="M0 -14 V0 H11" />}
            {i === 1 && <path d="M-18 0 H-9 L-4 -11 L4 11 L9 0 H18" />}
            {i === 2 && (
              <g transform="rotate(-45)">
                <rect x="-18" y="-9" width="36" height="18" rx="9" />
                <path d="M0 -9 V9" />
              </g>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}

/* 4 — Daha uzun değil, daha dolu: aralanmış bir kapı. Sade bir kasa ve içe doğru açılmış kanat; kanadın
   ardındaki boşluk önü açık bir gelecek. Tek fikir, üç çizgi. */
function Threshold(ink: string) {
  return (
    <svg viewBox="0 0 240 240" width={SIZE} height={SIZE} aria-hidden="true">
      <g stroke={ink} {...STROKE}>
        {/* Kasa */}
        <path d="M62 240 V44 H178 V240" />
        {/* Kanat: menteşe solda, bize doğru açılmış */}
        <path d="M62 44 L134 70 V224 L62 240" />
        {/* Kol */}
        <circle cx="118" cy="150" r="5" fill={ink} stroke="none" />
      </g>
    </svg>
  );
}

const cards: Card[] = [
  {
    key: "moments",
    bg: "#3a2016", // derin sıcak kahve (Apple Environment paket kartı)
    ink: "#ebb98f", // bakır-krem çizim
    title: "Life is bigger than a report.",
    lead: "The meaning of a treatment is bigger than what fits in a report.",
    text: "Making a plan you had put off. Watching a child grow. One more conversation with someone you love. Or doing something on your own again that has needed help for a long time. This is where we see what research means in a life.",
    art: Moments,
  },
  {
    key: "person",
    bg: "#ff0a54", // Human kırmızısı
    ink: "#ffffff",
    title: "Behind every diagnosis, a person.",
    lead: "What moves us isn’t only how complex the human body is.",
    text: "It’s what could change in a person’s life when we understand it better. The person behind a diagnosis still has wishes, habits, people they love, and things they want to do. That’s what should sit at the center of the technology we build.",
    art: Person,
  },
  {
    key: "paths",
    bg: "#0fd35e", // Apple yeşili
    ink: "#0a3a20",
    title: "What becomes possible?",
    lead: "Every model, every experiment, every new approach comes back to one question.",
    text: "What could this make possible in a person’s life? More time? A function regained? A treatment option that doesn’t exist today? That’s where we look when we set the direction of our research.",
    art: Paths,
  },
  {
    key: "threshold",
    bg: "#ff9f3d", // sıcak kayısı
    ink: "#3a1f00",
    title: "Not longer. Fuller.",
    lead: "Living longer matters. So does how you get to live it.",
    text: "Not just waiting for the future, but being able to plan for it again. That’s what making more possible means to us.",
    art: Threshold,
  },
];

export default function LifeCards() {
  return (
    <section aria-label="Why we do this" className="bg-white pb-32 text-text-strong max-md:pb-20 [[data-theme=dark]_&]:bg-black">
      {/* Kart sıralarından biraz daha geniş: min(1280px, 100vw − 96px) */}
      <div className={`${styles.lifeGrid} mx-auto grid w-[min(1280px,100vw-2*var(--edge))] grid-cols-2 gap-x-6 gap-y-14 max-md:grid-cols-1 max-md:gap-y-10`}>
        {cards.map((c, i) => (
          <Reveal key={c.key} as="article" delay={(i % 2) * 140}>
            <GrowingLifeCard>
              <div
                className={`${styles.lifeImage} flex h-[440px] flex-col items-center justify-between overflow-hidden rounded-[28px] pt-9 pb-9 text-center max-md:h-[380px]`}
                style={{ background: c.bg, color: c.ink }}
              >
                <span className="flex flex-1 items-center justify-center">
                  {c.art(c.ink, c.bg)}
                </span>
                <h3 className="max-w-[420px] px-8 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] max-md:text-[24px]">
                  {c.title}
                </h3>
              </div>
            </GrowingLifeCard>
            <p className={`${styles.cardCopy} mt-6 text-[15px] leading-snug text-text-secondary`}>
              <strong className="font-semibold text-text-strong">{c.lead}</strong>{" "}
              {c.text}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
