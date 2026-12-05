"use client";

import { useCompanyCarousel } from "./use-company-carousel";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import Image from "next/image";

// Careers bölümleriyle aynı hiza (Newsroom genişliği)
const GAP = 16;
const INNER = "min(976px, 100vw - 2 * var(--edge))";
const SIDE = `calc((100vw - ${INNER}) / 2)`;
const W = 340;
const H = 500;

type Team = { slug: string; name: string; image: string };

/* Apple Careers "Diğer ekipleri keşfedin" karşılığı: VARL'daki araştırma ve ürün takımları. Fotoğraflar takımın
   işine göre eşlendi (tasarım duvarı → Design, kayıt ekibi → Communications, sera laboratuvarı → Life Sciences…). */
const teams: Team[] = [
  { slug: "design", name: "Design", image: "/photos/teams/design.jpg" },
  { slug: "software", name: "Software", image: "/photos/teams/software.jpg" },
  { slug: "intelligence", name: "Models & Intelligence", image: "/photos/teams/intelligence.jpg" },
  { slug: "hardware", name: "Hardware & Instruments", image: "/photos/teams/hardware.jpg" },
  { slug: "biology", name: "Life Sciences", image: "/photos/teams/biology.jpg" },
  { slug: "lab", name: "Laboratory Research", image: "/photos/teams/lab.jpg" },
  { slug: "field", name: "Field Research", image: "/photos/teams/field.jpg" },
  { slug: "programs", name: "Program Management", image: "/photos/teams/programs.jpg" },
  { slug: "communications", name: "Communications", image: "/photos/teams/communications.jpg" },
  { slug: "community", name: "Community & Outreach", image: "/photos/teams/community.jpg" },
];

/**
 * Careers "Explore other teams": siyah zeminde yatay kayan dikey fotoğraf kartları (312×500, 28px köşe). Başlık
 * üstte ortada, altta beyaz "Learn more" pill; okunurluk için üstten ve alttan hafif karartma. Altta sağda oklar.
 */
export default function CareersOtherTeams() {
  const { ref, id, atStart, atEnd, page } = useCompanyCarousel();

  const arrow =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-opacity duration-200 disabled:cursor-default disabled:opacity-35 enabled:cursor-pointer enabled:hover:bg-white/20";

  return (
    <section data-company-section="other-teams" aria-labelledby="other-teams-heading" className="bg-black pt-24 pb-28 text-white">
      <div style={{ paddingInline: SIDE }}>
        <h2 id="other-teams-heading" className="mb-14 text-[48px] font-semibold leading-none tracking-[-0.03em] max-md:text-[34px]">
          Explore other teams.
        </h2>
      </div>

      <div
        ref={ref}
        id={id}
        tabIndex={0}
        aria-label="Other teams"
        data-company-carousel
        className="flex items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap: GAP, paddingLeft: SIDE, paddingRight: 24 }}
      >
        {teams.map((t) => (
          <Link
            key={t.slug}
            href={`/careers/teams/${t.slug}`}
            className="group relative flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-[28px] bg-[#1d1d1f] text-center"
            style={{ width: `min(${W}px, 76vw)`, height: `min(${H}px, 112vw)` }}
          >
            <Image
              src={t.image}
              alt=""
              fill
              sizes={`(min-width: 768px) ${W}px, 76vw`}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              style={{ transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)" }}
            />
            {/* Başlık ve pill okunurluğu için üstten ve alttan karartma */}
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-black/60 to-transparent" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/45 to-transparent" />
            <h3 className="relative px-6 pt-8 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em]">{t.name}</h3>
            <span className="relative mb-7 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#111113] transition-colors duration-200 group-hover:bg-[#e8e8ea]">
              Learn more
            </span>
          </Link>
        ))}
      </div>

      <div data-company-controls className="mt-8 flex justify-end gap-3" style={{ paddingInline: SIDE }}>
        <button type="button" onClick={() => page(-1)} disabled={atStart} aria-label="Previous team" aria-controls={id} className={arrow}>
          <CaretLeft size={15} weight="bold" />
        </button>
        <button type="button" onClick={() => page(1)} disabled={atEnd} aria-label="Next team" aria-controls={id} className={arrow}>
          <CaretRight size={15} weight="bold" />
        </button>
      </div>
    </section>
  );
}
