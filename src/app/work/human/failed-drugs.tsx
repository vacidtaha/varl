"use client";

import { useEffect, useRef, useState } from "react";
import {
  CaretDown,
  CaretUp,
  CurrencyDollar,
  Flask,
  Hourglass,
  Users,
  type Icon,
} from "@phosphor-icons/react";
import Reveal from "@/components/reveal";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const ROW = 76; // çark satır yüksekliği (px)
const VISIBLE = 5; // ortadaki + üstte/altta ikişer
const STEP_MS = 3200;
const MOVE_MS = 700;

type Stat = { icon: Icon; value: string; text: string };
type Drug = { name: string; stats: Stat[] };

/* Kaynaklı rakamlar: şirket açıklamaları ve mali raporlar (satın alma bedeli ya da değer düşüklüğü). Tutar
   açıklanmamışsa yazılmaz; süre, deneme ve hasta sayısı gibi açık bilgiler kullanılır. Her madde ayrı istatistik. */
const drugs: Drug[] = [
  {
    name: "Rova-T",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$5.8B",
        text: "Paid by AbbVie for Stemcentrx, the company behind Rova-T.",
      },
      {
        icon: Flask,
        value: "3 trials",
        text: "Three failed trials in small cell lung cancer. No survival benefit in any.",
      },
      {
        icon: Hourglass,
        value: "3 years",
        text: "From the 2016 acquisition to the end of the program in 2019.",
      },
    ],
  },
  {
    name: "Magrolimab",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$4.9B",
        text: "Paid by Gilead for Forty Seven, chiefly for magrolimab.",
      },
      {
        icon: Flask,
        value: "Phase 3",
        text: "Failed in blood cancers; solid-tumor trials stopped after a clinical hold and patient deaths.",
      },
      {
        icon: Hourglass,
        value: "4 years",
        text: "2020 to 2024, from acquisition to removal from the pipeline.",
      },
    ],
  },
  {
    name: "Emraclidine",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$3.5B",
        text: "Impairment AbbVie recorded after the drug failed.",
      },
      {
        icon: Flask,
        value: "2 trials",
        text: "Both Phase 2 EMPOWER trials in schizophrenia missed their primary endpoint.",
      },
      {
        icon: CurrencyDollar,
        value: "$8.7B",
        text: "What AbbVie had paid for Cerevel a year earlier, largely for this drug.",
      },
    ],
  },
  {
    name: "Bempegaldesleukin",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$1.85B",
        text: "Paid upfront by Bristol Myers Squibb to pair bempeg with Opdivo.",
      },
      {
        icon: Flask,
        value: "3 trials",
        text: "Melanoma, kidney and bladder cancer: no benefit over Opdivo alone.",
      },
      { icon: Hourglass, value: "4 years", text: "2018 to 2022." },
    ],
  },
  {
    name: "Cenicriviroc",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$1.7B",
        text: "Value of Allergan’s 2016 deal for Tobira, built around this drug.",
      },
      {
        icon: Users,
        value: "1,778",
        text: "Patients enrolled in the Phase 3 trial before it was stopped for futility.",
      },
      { icon: Hourglass, value: "5 years", text: "2016 to 2021." },
    ],
  },
  {
    name: "Felmetatug vedotin",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$1B",
        text: "Impairment Pfizer recorded when it ended the program.",
      },
      {
        icon: Flask,
        value: "Phase 1",
        text: "Never went further. Unlikely to beat standard chemotherapy.",
      },
    ],
  },
  {
    name: "Alofisel",
    stats: [
      {
        icon: CurrencyDollar,
        value: "$490M",
        text: "Written down by Takeda after the Phase 3 miss.",
      },
      {
        icon: Users,
        value: "594",
        text: "Patients in the confirmatory trial. It missed combined remission at 24 weeks.",
      },
    ],
  },
  {
    name: "Tominersen",
    stats: [
      {
        icon: Users,
        value: "791",
        text: "Participants in 18 countries: the largest Huntington’s disease trial ever run.",
      },
      {
        icon: Hourglass,
        value: "4 years",
        text: "2017 to 2021. Dosing stopped when benefit didn’t outweigh risk.",
      },
    ],
  },
  {
    name: "Solanezumab",
    stats: [
      {
        icon: Hourglass,
        value: "19 years",
        text: "2004 to 2023, in Alzheimer’s disease.",
      },
      {
        icon: Flask,
        value: "4 trials",
        text: "Four Phase 3 trials. It lowered amyloid; it didn’t slow decline.",
      },
    ],
  },
  {
    name: "Aduhelm",
    stats: [
      {
        icon: Hourglass,
        value: "17 years",
        text: "2007 to 2024, in Alzheimer’s disease.",
      },
      {
        icon: Flask,
        value: "1 approval",
        text: "Accelerated approval in 2021 without clear benefit. Abandoned in 2024.",
      },
    ],
  },
  {
    name: "Verubecestat",
    stats: [
      {
        icon: Hourglass,
        value: "6 years",
        text: "2012 to 2018, in Alzheimer’s disease.",
      },
      {
        icon: Flask,
        value: "2 trials",
        text: "Both Phase 3 trials stopped for futility. Some patients got worse.",
      },
    ],
  },
  {
    name: "Asundexian",
    stats: [
      {
        icon: Hourglass,
        value: "3 years",
        text: "2020 to 2023, for stroke prevention in atrial fibrillation.",
      },
      {
        icon: Flask,
        value: "Phase 3",
        text: "Stopped early: less effective than the drug it was meant to replace.",
      },
    ],
  },
  {
    name: "Vibostolimab",
    stats: [
      {
        icon: Hourglass,
        value: "5 years",
        text: "2019 to 2024, in lung cancer.",
      },
      {
        icon: Flask,
        value: "Phase 3",
        text: "Several trials halted. The whole program was discontinued.",
      },
    ],
  },
];

/**
 * Human: dijital ikiz sahnesinin altında. Sorunun ölçeği (boşa giden milyarlar), neden (eksik resim) ve yaklaşımımız.
 * Ortada "çark": başarısız ilaç adayları dikey bir tamburda döner; ortadaki net, üst/alttakiler kademeli solgun,
 * daha uzaktakiler görünmez. Ortadaki değişince yanındaki açıklama (ne için, kim, ne kadar, ne oldu) çapraz solar.
 */
export default function FailedDrugs() {
  const [n, setN] = useState(0); // sınırsız sayaç; ilaç = n mod uzunluk
  const i = ((n % drugs.length) + drugs.length) % drugs.length;
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const start = () => {
      stop();
      timer.current = window.setInterval(() => setN((v) => v + 1), STEP_MS);
    };
    const stop = () => {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = null;
    };
    const vis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [paused, n]);

  const step =
    "flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-text transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--text)_13%,transparent)]";
  // Toplam: açıklanan tutarlar (5.8 + 4.9 + 3.5 + 1.85 + 1.7 + 1.0 + 0.49 ≈ 19.2)
  const half = Math.floor(VISIBLE / 2);

  return (
    <section
      aria-labelledby="cost-heading"
      className="bg-white py-28 text-text-strong max-md:py-16 [[data-theme=dark]_&]:bg-black"
    >
      <div className="mx-auto w-[min(976px,100vw-2*var(--edge))]">
        {/* 1 · Ölçek */}
        <Reveal threshold={0.4}>
          <h2
            id="cost-heading"
            className="text-[56px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[32px]"
          >
            <span
              className="inline-block rounded-[18px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
              style={{
                boxDecorationBreak: "clone",
                WebkitBoxDecorationBreak: "clone",
              }}
            >
              Billions of dollars.
            </span>
            <br />
            Answers still missing.
          </h2>
        </Reveal>
        <Reveal threshold={0.3} delay={80}>
          <p className="mt-10 max-w-[860px] text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:mt-7 max-md:text-[17px]">
            A share of the billions spent on drug development goes to candidates
            that never become an approved treatment. Years of research can stop
            when the expected benefit doesn’t appear, or when serious safety
            problems emerge. Investing more doesn’t mean knowing more about what
            will happen.
          </p>
        </Reveal>

        {/* 2 · Toplam + çark */}
        <Reveal threshold={0.2} className="mt-24 max-md:mt-14">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-text-tertiary">
            Spent on the programs below, with disclosed figures alone
          </p>
          <p className="mt-2 text-[96px] font-semibold leading-none tracking-[-0.05em] max-md:text-[56px]">
            $19B+
          </p>
          <p className="mt-3 text-[17px] text-text-secondary max-md:text-[15px]">
            Not one of them became a treatment.
          </p>
        </Reveal>

        <Reveal threshold={0.2} className="mt-14 max-md:mt-10">
          <div
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-16 max-md:grid-cols-1 max-md:gap-8"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Çark: solda yukarı/aşağı okları (Principles panelindeki gibi), yanında adlar sayfa zemininde döner */}
            <div className="flex items-center gap-6">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => setN((v) => v - 1)}
                  className={step}
                >
                  <CaretUp size={13} weight="bold" />
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => setN((v) => v + 1)}
                  className={step}
                >
                  <CaretDown size={13} weight="bold" />
                </button>
              </div>
              <div
                className="relative min-w-0 flex-1 overflow-hidden"
                style={{ height: ROW * VISIBLE }}
                aria-hidden="true"
              >
                {/* Üst ve alt kenar: zeminden şeffafa, tambur derinliği */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-white to-transparent [[data-theme=dark]_&]:from-black" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-white to-transparent [[data-theme=dark]_&]:from-black" />
                {/* Sonsuz tambur: sayaç sınırsız (n), görünen 7 öğe n−3…n+3; her öğe kendi satırında mutlak konumda,
                  liste bütün olarak kayar. Uçtaki öğeler zaten görünmez olduğundan giriş/çıkış fark edilmez */}
                <ul
                  className="relative"
                  style={{
                    height: ROW * VISIBLE,
                    transform: `translateY(${(half - n) * ROW}px)`,
                    transition: `transform ${MOVE_MS}ms ${EASE}`,
                  }}
                >
                  {Array.from({ length: 7 }, (_, j) => n - 3 + j).map((k) => {
                    const x =
                      drugs[((k % drugs.length) + drugs.length) % drugs.length];
                    const dist = Math.abs(k - n);
                    // ortada 1, ±1 0.42, ±2 0.16, uzak 0
                    const o =
                      dist === 0
                        ? 1
                        : dist === 1
                          ? 0.42
                          : dist === 2
                            ? 0.16
                            : 0;
                    return (
                      <li
                        key={k}
                        className="absolute inset-x-0 flex items-center"
                        style={{ top: k * ROW, height: ROW }}
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setN(k)}
                          className="text-left text-[40px] font-semibold leading-none tracking-[-0.03em] max-md:text-[28px]"
                          style={{
                            opacity: o,
                            transform: `scale(${dist === 0 ? 1 : 0.92})`,
                            transformOrigin: "left center",
                            transition: `opacity ${MOVE_MS}ms ${EASE}, transform ${MOVE_MS}ms ${EASE}`,
                          }}
                        >
                          {x.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Maddeler (Apple Environment): her istatistik ayrı — solda çizgi simge, yanında dev rakam, altında gri açıklama */}
            <div
              className="relative min-h-[480px] max-md:min-h-[420px]"
              aria-live="polite"
            >
              {drugs.map((x, k) => (
                <div
                  key={x.name}
                  className="absolute inset-0 flex flex-col justify-center gap-10 max-md:gap-8"
                  aria-hidden={k !== i}
                  style={{
                    opacity: k === i ? 1 : 0,
                    visibility: k === i ? "visible" : "hidden",
                    transition: `opacity ${MOVE_MS * 0.6}ms ${EASE} ${k === i ? MOVE_MS * 0.3 : 0}ms, visibility 0s linear ${k === i ? 0 : MOVE_MS}ms`,
                  }}
                >
                  {x.stats.map((st, j) => {
                    const Glyph = st.icon;
                    return (
                      <div key={j}>
                        <div className="flex items-center gap-4">
                          <Glyph
                            size={56}
                            weight="light"
                            aria-hidden="true"
                            className="shrink-0 text-[#ff0a54] max-md:h-11 max-md:w-11"
                          />
                          <p className="text-[64px] font-semibold leading-none tracking-[-0.05em] tabular-nums max-md:text-[44px]">
                            {st.value}
                          </p>
                        </div>
                        <p className="mt-3 max-w-[400px] text-[17px] leading-[1.35] tracking-[-0.01em] text-text-secondary max-md:text-[15px]">
                          {st.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-snug text-text-tertiary">
            Figures are acquisition prices or impairment charges disclosed by
            the companies. Development costs are typically not disclosed; where
            none is public, none is shown.
          </p>
        </Reveal>

        {/* 3 · Neden */}
        <Reveal threshold={0.3} className="mt-28 max-md:mt-16">
          <h3 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[28px]">
            Advanced tools. Still an incomplete picture.
          </h3>
        </Reveal>
        <div className="mt-8 flex max-w-[860px] flex-col gap-7 max-md:mt-6 max-md:gap-6">
          <Reveal threshold={0.3} delay={60}>
            <p className="text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:text-[17px]">
              A drug changing the molecule it targets doesn’t mean it will stop
              the disease. A promising result in the lab may not find the same
              response in the human body. There’s a big difference between
              seeing a change in one part and knowing a person will get better.
            </p>
          </Reveal>
          <Reveal threshold={0.3} delay={120}>
            <p className="text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:text-[17px]">
              Because the body doesn’t work as a set of independent parts.
              Interactions between cells and organs can change the outcome of an
              intervention. While the expected effect appears in one place, harm
              can emerge in another. When existing experiments can’t reflect all
              of these relationships, important problems only become visible in
              human studies.
            </p>
          </Reveal>
        </div>

        {/* 4 · Yaklaşım */}
        <Reveal threshold={0.3} className="mt-24 max-md:mt-14">
          <h3 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[28px]">
            Research earlier, instead of learning later.
          </h3>
        </Reveal>
        <div className="mt-8 flex max-w-[860px] flex-col gap-7 max-md:mt-6 max-md:gap-6">
          <Reveal threshold={0.3} delay={60}>
            <p className="text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:text-[17px]">
              That’s what we’re changing. With biological twins, we explore a
              treatment idea while it’s still being developed, across more
              connections, possible benefits, and risks. We direct time and
              resources to the candidates most worth testing. Not to skip
              experiments, but to arrive at them better prepared.
            </p>
          </Reveal>
          <Reveal threshold={0.3} delay={140}>
            <p className="text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-strong max-md:text-[19px]">
              Not just trying more. Knowing better what to try.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
