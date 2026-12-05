"use client";

import { useState } from "react";
import Link from "next/link";
import { CaretDown, CaretRight } from "@phosphor-icons/react";

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

type Team = { name: string; text: string; roles: string[] };

/* Kurumsal fonksiyonlar (Apple Careers "Corporate Functions" listesinin VARL karşılığı). Bilim ve mühendislik
   takımları burada değil; onlar ayrı bölümde. */
const teams: Team[] = [
  {
    name: "Administration",
    text: "Keeps a fast-moving organization organized and focused. Supports senior leaders, welcomes VARL team members and visitors, and coordinates the groups that keep everything running.",
    roles: ["Executive assistance", "Office coordination", "Reception and visitor experience", "Travel and events"],
  },
  {
    name: "Environment & Social Initiatives",
    text: "Works across teams to hold VARL to the same standard on the planet and on people as it holds on its research. Sets the goals, measures the footprint, and reports what it finds.",
    roles: ["Environmental programs", "Supplier responsibility", "Community and education", "Sustainability reporting"],
  },
  {
    name: "Finance",
    text: "Plays a critical role in the day-to-day financial health of VARL, working with every team to make long-term work fundable and to create value for the institution and its investors.",
    roles: ["Financial planning and analysis", "Accounting and controllership", "Treasury", "Tax", "Procurement and payments"],
  },
  {
    name: "Global Security",
    text: "Protects what VARL values most, its people and its work, against both ordinary and unusual security challenges, from laboratories and campuses to the information that leaves them.",
    roles: ["Physical security", "Executive protection", "Investigations", "Crisis management", "Business continuity"],
  },
  {
    name: "Information Systems & Technology",
    text: "Supports VARL from the inside out. Builds the technology infrastructure that is our nervous system and connects the whole VARL experience, from the moment an idea forms to the moment a result is shared.",
    roles: ["Enterprise systems", "IT infrastructure and networks", "Information security", "Internal tools and platforms", "Data and analytics"],
  },
  {
    name: "Legal",
    text: "Manages legal questions as unique as they are complex. Protects VARL’s intellectual property while ensuring compliance with the high ethical standards the institution sets for itself.",
    roles: ["Intellectual property", "Corporate and commercial law", "Regulatory and compliance", "Privacy", "Research ethics and agreements"],
  },
  {
    name: "People",
    text: "Strengthens the culture of VARL and helps the company reach its goals by helping everyone reach their full potential and do the best work of their lives.",
    roles: ["Talent acquisition", "People partners", "Learning and development", "Compensation and benefits", "Inclusion and belonging"],
  },
  {
    name: "Places",
    text: "Creates the environments where VARL’s story unfolds. Each one designed to support innovation, connection, and the work our teams do best, from labs to offices to the spaces between them.",
    roles: ["Real estate and development", "Workplace design", "Facilities operations", "Lab planning and construction"],
  },
  {
    name: "Policy & Government Affairs",
    text: "Helps shape and carry out public policy strategy and communications on the range of issues that affect VARL, in dialogue with governments, regulators, and institutions.",
    roles: ["Public policy", "Government relations", "Regulatory affairs", "Corporate communications"],
  },
];

/**
 * Careers kurumsal fonksiyonlar akordeonu (Apple Careers "Kurumsal Görevler ekibinde uzmanlığınızı bulun"): siyah
 * zemin, iki satır büyük başlık; ince çizgilerle ayrılmış satırlar — solda fonksiyon adı, ortada tek paragraf,
 * sağda ok. Satıra basınca rol aileleri yumuşakça açılır (grid-rows), ok 180° döner. Aynı anda tek satır açık.
 */
export default function CareersTeams() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section data-company-section="teams" aria-labelledby="teams-heading" className="bg-black pt-24 pb-36 text-white">
      {/* Newsroom ile aynı hiza */}
      <div className="mx-auto w-[min(976px,100vw-2*var(--edge))]">
        <h2 id="teams-heading" className="max-w-[640px] text-[48px] font-semibold leading-[1.12] tracking-[-0.028em] max-md:text-[34px]">
          Find your expertise on the Corporate Functions team.
        </h2>

        <ul className="mt-16">
          {teams.map((t, i) => {
            const on = open === i;
            return (
              <li key={t.name} className="border-t border-white/15 last:border-b">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setOpen(on ? null : i)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)_auto] items-start gap-x-12 py-10 text-left max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-4 max-md:gap-y-3 max-md:py-6"
                >
                  <span className="text-[28px] font-medium leading-[1.15] tracking-[-0.022em] max-md:text-[24px]">{t.name}</span>
                  <span className="max-w-[440px] text-[16px] leading-[1.45] text-white/72 max-md:col-span-2 max-md:row-start-2 max-md:text-[15px]">{t.text}</span>
                  <span
                    className="mt-1 flex h-7 w-7 items-center justify-center text-white/85 max-md:col-start-2 max-md:row-start-1"
                    style={{ transform: on ? "rotate(180deg)" : "rotate(0deg)", transition: `transform 520ms ${EASE}` }}
                    aria-hidden="true"
                  >
                    <CaretDown size={22} weight="bold" />
                  </span>
                </button>
                {/* Açılan kısım: rol aileleri, açıklama sütununun hizasında */}
                <div className="grid" aria-hidden={!on} inert={!on} style={{ gridTemplateRows: on ? "1fr" : "0fr", transition: `grid-template-rows 520ms ${EASE}` }}>
                  <div className="overflow-hidden">
                    <div
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)_auto] gap-x-12 pb-11 max-md:grid-cols-1 max-md:pb-8"
                      style={{ opacity: on ? 1 : 0, transition: `opacity 360ms ${EASE} ${on ? 140 : 0}ms` }}
                    >
                      <span aria-hidden="true" className="max-md:hidden" />
                      <div>
                        <ul className="flex flex-col gap-3 text-[17px] leading-snug text-white/90">
                          {t.roles.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                        {/* Apple mavisi bağlantı: o takımın açık pozisyonları */}
                        <Link
                          href={`/careers/roles?team=${encodeURIComponent(t.name)}`}
                          tabIndex={on ? 0 : -1}
                          className="mt-6 inline-flex items-center gap-1 text-[17px] text-[#2997ff] hover:underline"
                        >
                          Explore open roles on the {t.name} team
                          <CaretRight size={14} weight="bold" aria-hidden="true" />
                        </Link>
                      </div>
                      <span aria-hidden="true" className="w-7 max-md:hidden" />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
