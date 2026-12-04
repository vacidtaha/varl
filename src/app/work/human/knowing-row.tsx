"use client";

import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import Image from "next/image";

// Company sayfasındaki Purpose / How We Work kart sırasıyla aynı ölçüler ve hiza
const GAP = 16;
const EASE = "cubic-bezier(0.4, 0, 0.6, 1)"; // Apple'ın belirme eğrisi
const INNER = "min(1120px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const H = 520;

type Card = {
  key: string;
  wide: boolean; // yatay 720 / dikey 420
  headline: string; // fotoğrafın üstündeki kısa başlık
  lead: string; // alttaki kalın giriş
  text: string; // alttaki paragraf
  image: string;
};

/* Metnin dört paragrafı, dört karta: kişi → laboratuvar → model → daha iyi aday */
const cards: Card[] = [
  {
    key: "diagnosis",
    wide: true,
    headline: "Same diagnosis. Different story.",
    lead: "A name isn’t an answer.",
    text: "Putting a name to a disease does not always mean we have an effective way to treat it. Why it progresses, which interventions it will respond to, and how lost function might be restored remain questions that need further research. And the same diagnosis does not tell the same story for everyone.",
    image: "/photos/human/person.jpg",
  },
  {
    key: "road",
    wide: false,
    headline: "From promise to proof.",
    lead: "The road is long.",
    text: "The path from a promising idea to a reliable treatment is also long. One approach may not be effective enough. Another may reduce the problem it targets while causing harm elsewhere in the body. Finding a better answer means understanding not only the disease, but also the person living with it.",
    image: "/photos/human/lab.jpg",
  },
  {
    key: "model",
    wide: true,
    headline: "A model built around you.",
    lead: "Why we build personal models.",
    text: "That is why we are developing personalized biological models. These models allow us to examine the relationships underlying different measurements, investigate the mechanisms that sustain disease, and evaluate the potential effects of interventions together. We aim not only to help choose among existing treatments, but also to develop new medicines and approaches to repair when no adequate option exists.",
    image: "/photos/human/model.jpg",
  },
  {
    key: "candidates",
    wide: false,
    headline: "Better candidates.",
    lead: "What we’re after.",
    text: "Our goal is not to bypass the testing that treatments must undergo. It is to bring better candidates to those tests. By evaluating what we learn from our models through experiments, we aim to open a new path where adequate answers do not yet exist.",
    image: "/photos/human/chip.jpg",
  },
];

/**
 * Human: hero'nun altında, Company'deki Purpose kart sırasıyla aynı düzen. Başlık, dört fotoğraf kartı (yatay,
 * dikey, yatay, dikey); her kartın altında kalın giriş + paragraf. Yatay kayar, altta sağda oklar.
 */
export default function KnowingRow() {
  const ref = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [shown, setShown] = useState(false);

  // Apple tarzı belirme: bölümün %20'si görünür olunca başlık, ardından kartlar soldan sağa sırayla belirir;
  // bir kez oynar. Hareket azaltma tercihinde animasyonsuz gösterilir
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        // Hareket azaltma: ilk gözlemde (görünür olsun olmasın) animasyonsuz göster
        if (reduce || entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Belirme stili: hareket yok, yalnızca yumuşak solma; Apple eğrisi, 1 sn; `i` ile 120 ms kademeli gecikme
  const reveal = (i: number): React.CSSProperties => ({
    opacity: shown ? 1 : 0,
    transition: `opacity 1000ms ${EASE} ${i * 120}ms`,
  });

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

  // Purpose ile aynı kaydırma: sağ ok sona, sol ok başa; ease-in-out, ~1 sn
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
    <section ref={root} aria-labelledby="knowing-heading" className="mt-28 bg-white py-20 text-text-strong [[data-theme=dark]_&]:bg-black">
      <h2
        id="knowing-heading"
        className="mb-12 text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[32px]"
        style={{ paddingInline: SIDE, ...reveal(0) }}
      >
        Knowing is one thing.
        <br />
        Changing it is another.
      </h2>

      <div
        ref={ref}
        className="flex items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, paddingLeft: SIDE, paddingRight: 24 }}
      >
        {cards.map((c, i) => (
          <article key={c.key} className="shrink-0" style={{ width: c.wide ? "min(720px, 84vw)" : "min(420px, 84vw)", ...reveal(i + 1) }}>
            <div
              className="relative flex flex-col items-center justify-end overflow-hidden rounded-[28px] bg-[#1d1d1f] text-center text-white"
              style={{ height: `min(${H}px, 112vw)` }}
            >
              <Image src={c.image} alt="" fill sizes={c.wide ? "720px" : "420px"} className="object-cover" />
              {/* Yazı okunurluğu için alttan hafif karartma */}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
              <h3 className="relative px-8 pb-10 text-[28px] font-semibold leading-tight tracking-[-0.02em]">{c.headline}</h3>
            </div>
            <p className="mt-6 text-[15px] leading-snug text-text-secondary">
              <strong className="font-semibold text-text-strong">{c.lead}</strong> {c.text}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex justify-end gap-3" style={{ paddingInline: SIDE, ...reveal(3) }}>
        <button type="button" onClick={() => page(-1)} disabled={atStart} aria-label="Previous" className={arrow}>
          <CaretLeft size={16} weight="bold" />
        </button>
        <button type="button" onClick={() => page(1)} disabled={atEnd} aria-label="Next" className={arrow}>
          <CaretRight size={16} weight="bold" />
        </button>
      </div>
    </section>
  );
}
