"use client";

import { useEffect, useRef, useState } from "react";
import { Brain, CaretLeft, CaretRight, Crosshair, HandHeart, Heartbeat, PuzzlePiece, type Icon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/reveal";
import { slug } from "@/components/header-data";

// Sayfadaki diğer sıralarla aynı hiza (Newsroom genişliği)
const GAP = 20;
const INNER = "min(976px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const W = 420;
const H = 560;

type Area = {
  key: string;
  name: string; // alan adı: kartın üstünde
  page: string; // header menüsündeki "More from Human" adı → alanın kendi sayfası (/work/human/<slug>)
  line: string; // kısa cümle: alt açıklamanın kalın girişi
  text: string; // alt açıklama
  icon: Icon; // fotoğraf gelene kadar kartın ortasındaki çizgi simge
  image?: string; // fotoğraf: kartı tam kaplar
};

const areas: Area[] = [
  {
    key: "cancer",
    page: "Cancer",
    name: "Cancer",
    line: "Target the tumor.\nProtect what’s healthy.",
    text: "We start from the biology of your cancer and build new treatment candidates around it. Then we study not only what each one does to the tumor, but what it does to the rest of you.",
    icon: Crosshair,
    image: "/photos/focus/cancer-tissue.jpg",
  },
  {
    key: "neuro",
    page: "Neurology & Neuroregeneration",
    name: "Brain and spinal cord",
    line: "Ways to reconnect.",
    text: "In diseases and injuries of the nervous system, we study how damaged tissue repairs itself, and how to support it. From movement to sensation, we look for new paths back to lost function.",
    icon: Brain,
    image: "/photos/focus/brain.jpg",
  },
  {
    key: "heart",
    page: "Cardiovascular",
    name: "Heart and vessels",
    line: "More in every beat.",
    text: "We study heart and vascular disease within a person’s own biology, and look for new ways to intervene. Not only to stop the disease from progressing. To repair the tissue it has already damaged.",
    icon: Heartbeat,
    image: "/photos/focus/heart-3d.jpg",
  },
  {
    key: "repair",
    page: "Organ & Tissue Restoration",
    name: "Organ and tissue repair",
    line: "Pushing the limits of repair.",
    text: "In the loss of organs, tissues, and limbs, we work on new biological paths to repair. Setting the body’s own repair processes in motion, and guiding them back toward function.",
    icon: HandHeart,
    image: "/photos/focus/tissue.jpg",
  },
  {
    key: "rare",
    page: "Rare & Complex Disease",
    name: "Rare and complex diseases",
    line: "Beyond ready answers.",
    text: "When existing options fall short, we start from the person’s biology. We map the processes that sustain the disease, and follow treatment paths no one has considered before.",
    icon: PuzzlePiece,
    image: "/photos/focus/cells.jpg",
  },
];

/**
 * Odak alanları (Careers "Explore other teams" kartı): dik fotoğraf kartları (420×560, 28px köşe), kartın tamamı
 * alanın kendi sayfasına bağlantı. Üstte ortada alan adı, altta beyaz "Learn more" pill; okunurluk için üstten ve
 * alttan hafif karartma. Kartın altında kalın kısa cümle + açıklama. Yatay kayar, sağda oklar.
 */
export default function FocusAreas() {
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

  // Her basışta tek kart, ease-in-out
  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const from = el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    const first = el.firstElementChild as HTMLElement | null;
    const stepW = (first?.offsetWidth ?? W) + GAP;
    const to = Math.max(0, Math.min(max, (Math.round(from / stepW) + dir) * stepW));
    const dist = to - from;
    if (Math.abs(dist) < 1) return;
    const dur = Math.min(1000, 500 + Math.abs(dist) * 0.35);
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
    <section aria-label="Focus areas" className="bg-white pb-28 text-text-strong max-md:pb-16 [[data-theme=dark]_&]:bg-black">
      <div
        ref={ref}
        className="flex items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, paddingLeft: SIDE, paddingRight: 24 }}
      >
        {areas.map((a, i) => {
          const Glyph = a.icon;
          return (
            <Reveal key={a.key} as="article" delay={i * 90} className="shrink-0" style={{ width: `min(${W}px, 76vw)` }}>
              <Link
                href={`/work/human/${slug(a.page)}`}
                className="group relative flex flex-col items-center justify-between overflow-hidden rounded-[28px] bg-[#1d1d1f] text-center text-white [[data-theme=dark]_&]:bg-[#161618]"
                style={{ height: `min(${H}px, 101vw)` }}
              >
                {a.image ? (
                  <Image
                    src={a.image}
                    alt=""
                    fill
                    sizes={`(min-width: 768px) ${W}px, 76vw`}
                    className="object-cover"
                  />
                ) : (
                  // Fotoğraf gelene kadar: ortada büyük kırmızı çizgi simge
                  <Glyph size={160} weight="thin" aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#ff0a54]" />
                )}
                {/* Başlık ve pill okunurluğu için üstten ve alttan karartma */}
                {a.image && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-black/60 to-transparent" />}
                {a.image && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/45 to-transparent" />}
                <h3 className="relative px-7 pt-9 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] max-md:text-[22px]">{a.name}</h3>
                <span className="relative mb-8 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#111113] transition-colors duration-200 group-hover:bg-[#e8e8ea]">
                  Learn more
                </span>
              </Link>
              <p className="mt-6 text-[17px] leading-snug text-text-secondary max-md:text-[15px]">
                <strong className="font-semibold text-text-strong">{a.line.replace("\n", " ")}</strong> {a.text}
              </p>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-10 flex justify-end gap-3" style={{ paddingInline: SIDE }}>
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
