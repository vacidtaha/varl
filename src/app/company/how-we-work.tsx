"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import Image from "next/image";

// Purpose (ValuesRow) ile aynı ölçüler ve hiza
const GAP = 16;
const INNER = "min(1120px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const H = 520;

type Card = {
  key: string;
  wide: boolean; // yatay 720 / dikey 420
  headline: string; // fotoğrafın üstündeki kısa başlık
  lead: string; // alttaki kalın giriş (maddenin adı)
  text: string; // alttaki açıklama
  image?: string; // yoksa gri yer tutucu
};

const cards: Card[] = [
  {
    key: "expertise",
    wide: true,
    headline: "One question. Many minds.",
    lead: "Same question. Different expertise.",
    text: "People who know different parts of a problem work on the same study. Expertise isn’t there to offer an opinion; it sets the direction of the research. A detail one person notices can change the approach another is building. So we bring different fields together at the start of the work, not at the end.",
    image: "/photos/work-1.jpg",
  },
  {
    key: "possibilities",
    wide: true,
    headline: "See what could happen.",
    lead: "We open up the possibilities first.",
    text: "What could a change improve? What else might it affect? Models help us explore these questions across different scenarios. So we don’t only follow the first path that comes to mind; we look at which other paths might be possible. To choose the next step we’ll test in the real world more carefully.",
    image: "/photos/work-2b.jpg",
  },
  {
    key: "build",
    wide: false,
    headline: "If it doesn’t exist, we build it.",
    lead: "If what we need isn’t there, we make it.",
    text: "Sometimes what’s missing is a measurement tool. Sometimes a model. Sometimes an approach no one has tried yet. We don’t shape our work around what off-the-shelf technology can do. We first work out what the problem needs, then build what meets that need. Sometimes the way to a new solution is a new instrument.",
    image: "/photos/work-3.jpg",
  },
  {
    key: "real",
    wide: true,
    headline: "It has to work for real.",
    lead: "It has to work in the real world.",
    text: "We compare what the model predicts with what we measure in the experiment. Where do they agree? Where do they part ways? Those differences show under which conditions an idea works, and what needs another look. We’re not after a trial that merely looks successful. We want a result we can explain: why it works, and where its limits are.",
    image: "/photos/work-4.jpg",
  },
  {
    key: "carry",
    wide: true,
    headline: "Never from zero.",
    lead: "Not from scratch every time.",
    text: "What we learn in one study doesn’t stay in that project. We record the results, the methods, and the paths that didn’t work. New findings send us back to re-evaluate our models and tools. So the next study starts not just from an answer, but from everything learned on the way to it.",
    image: "/photos/work-5.jpg",
  },
];

/**
 * How We Work: Purpose'un altında, aynı kart sırası düzeni. İki yatay fotoğraf kartı, bir dikey, iki yatay daha;
 * her kartın altında kalın giriş + açıklama. Yatay kayar, altta solda bağlantı, sağda oklar.
 */
export default function HowWeWork() {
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

  // Purpose ile aynı kaydırma: sağ ok sona, sol ok başa; kendi zamanlamamızla (ease-in-out, ~1 sn)
  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const from = el.scrollLeft;
    const to = dir === 1 ? el.scrollWidth - el.clientWidth : 0;
    const dist = to - from;
    if (Math.abs(dist) < 1) return;
    const dur = Math.min(1100, 600 + Math.abs(dist) * 0.35);
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
    <section aria-labelledby="how-heading" className="bg-[#f5f5f7] py-20 [[data-theme=dark]_&]:bg-[#1d1d1f]">
      <div style={{ paddingInline: SIDE }}>
        <h2 id="how-heading" className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong max-md:text-[32px]">
          How We Work
        </h2>
        <p className="mt-8 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-text-strong">
          This is how ideas move forward.
        </p>
        <p className="mt-5 mb-12 max-w-[680px] text-[17px] leading-[1.45] text-text-secondary">
          We start with a question we want to answer. We bring people who can see that question from different
          angles to the same table. We explore ideas with models, test them in experiments, and refine them with what
          we learn. And when the technology we need doesn’t exist yet, we build that too.
        </p>
      </div>

      <div
        ref={ref}
        className="flex items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, paddingLeft: SIDE, paddingRight: 24 }}
      >
        {cards.map((c) => (
          <article key={c.key} className="shrink-0" style={{ width: c.wide ? "min(720px, 84vw)" : "min(420px, 84vw)" }}>
            <div
              className="relative flex flex-col items-center justify-end overflow-hidden rounded-[28px] bg-[#c9c9ce] text-center text-white [[data-theme=dark]_&]:bg-[#3a3a3c]"
              style={{ height: `min(${H}px, 112vw)` }}
            >
              {c.image && (
                <Image src={c.image} alt="" fill sizes={c.wide ? "720px" : "420px"} className="object-cover" />
              )}
              {/* Yazı okunurluğu için alttan hafif karartma */}
              {c.image && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
              )}
              <h3 className="relative px-8 pb-10 text-[28px] font-semibold leading-tight tracking-[-0.02em]">{c.headline}</h3>
            </div>
            <p className="mt-6 text-[15px] leading-snug text-text-secondary">
              <strong className="font-semibold text-text-strong">{c.lead}</strong> {c.text}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between" style={{ paddingInline: SIDE }}>
        <Link
          href="/company/how-we-work"
          className="group flex items-center gap-1 text-[15px] font-medium tracking-[-0.01em] text-blue"
        >
          Read how we work
          <ArrowUpRight
            size={14}
            weight="bold"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{ transitionTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)" }}
          />
        </Link>
        <div className="flex gap-3">
          <button type="button" onClick={() => page(-1)} disabled={atStart} aria-label="Previous" className={arrow}>
            <CaretLeft size={16} weight="bold" />
          </button>
          <button type="button" onClick={() => page(1)} disabled={atEnd} aria-label="Next" className={arrow}>
            <CaretRight size={16} weight="bold" />
          </button>
        </div>
      </div>
    </section>
  );
}
