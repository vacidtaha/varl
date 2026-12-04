import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bank } from "@phosphor-icons/react/dist/ssr";
import NewsroomIcon from "@/components/newsroom-icon";
import SearchIcon from "@/components/icons/search";
import { Logo } from "@/components/logo";
import NewsRow from "@/components/news-row";
import ValuesRow from "./values-row";
import Principles from "./principles";
import HowWeWork from "./how-we-work";
import CareersIntro from "./careers-intro";
import CareersManifesto from "./careers-manifesto";
import CareersTeams from "./careers-teams";
import CareersCta from "./careers-cta";
import CareersOtherTeams from "./careers-other-teams";
import CompanyReports from "./more-row";

export const metadata: Metadata = { title: "Company — VARL" };

export default function Company() {
  return (
    <main className="bg-white [[data-theme=dark]_&]:bg-transparent">
      {/* Hero: beyaz zemin; alttan yukarıya doğru sönen gri vinyet. Koyu modda aynı mantık kendi grileriyle */}
      <section className="relative flex min-h-[480px] w-full flex-col justify-center overflow-hidden pt-[42px] max-md:min-h-0 max-md:pb-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,#ededf0_0%,rgba(237,237,240,0)_55%)] [[data-theme=dark]_&]:bg-[linear-gradient(to_top,#161618_0%,rgba(22,22,24,0)_55%)]"
        />
        {/* Sayfa içi arama: hero'nun üst kısmında, başlıkla aynı sol hizada; başlık yerinden oynamaz */}
        <div className="absolute inset-x-0 top-[calc(42px+24px)] mx-auto w-full max-w-[1040px] px-8 pl-[72px] max-md:static max-md:mt-6 max-md:px-5">
          <label className="flex h-[40px] w-[320px] items-center gap-2.5 max-md:w-full rounded-[10px] border border-border bg-white/70 px-3.5 text-[14px] text-text-tertiary focus-within:border-text-tertiary [[data-theme=dark]_&]:bg-black/20">
            <SearchIcon size={15} strokeWidth={1.6} className="shrink-0" />
            <input
              type="search"
              placeholder="Search this page"
              aria-label="Search this page"
              className="min-w-0 flex-1 bg-transparent text-text-strong outline-none placeholder:text-text-tertiary"
            />
          </label>
        </div>
        {/* Footer genişliğinde: solda iki satırlı başlık, sağda VARL logosu (header'daki yazı logosu, büyük) */}
        <div className="relative mx-auto flex w-full max-w-[1040px] items-center justify-between px-8 pr-[72px] pl-[72px] max-md:mt-10 max-md:flex-col-reverse max-md:items-start max-md:gap-10 max-md:px-5">
          {/* Bağlantı mutlak konumlu: blok yüksekliğine katılmaz, başlık logoyla aynı hizada kalır */}
          <div className="relative">
            <h1 className="text-[44px] font-medium leading-[1.05] tracking-[-0.03em] text-text-strong max-md:text-[36px]">
              The Company
              <br />
              Today
            </h1>
            <Link
              href="/company/governance"
              className="group absolute top-full left-0 mt-5 inline-flex items-center gap-1 text-[15px] font-medium text-blue"
            >
              Explore governance
              <ArrowUpRight
                size={14}
                weight="bold"
                className="transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
          <Logo large className="h-[138px] w-[300px] max-md:h-[83px] max-md:w-[180px]" />
        </div>
      </section>

      {/* Kim olduğumuz: gri bant, köşesiz; içinde kayan kart sırası */}
      <ValuesRow />

      {/* İlkeler: Purpose'un altında, beyaz zeminde etkileşimli panel */}
      <Principles />

      {/* Nasıl çalışıyoruz: Purpose ile aynı gri bant ve kart sırası düzeni */}
      <HowWeWork />

      {/* Company reports: siyah bant */}
      <CompanyReports />

      {/* Kariyer girişi: kaydırmaya bağlı sahne — gradyan zemin + "Careers at VARL", sonra büyüyen fotoğraf */}
      <CareersIntro />

      {/* Kariyer manifestosu: gradyan zemin, bakır yazı, "Browse open roles" */}
      <CareersManifesto />

      {/* Takımlar: siyah zeminde akordeon */}
      <CareersTeams />

      {/* Kapanış çağrısı: kenarlardan bakır ışımalı siyah bant */}
      <CareersCta />

      {/* Diğer takımlar: dikey fotoğraf kartları */}
      <CareersOtherTeams />

      {/* Newsroom: en altta; ana sayfadaki kart sırası, beyaz zeminde gri kartlar */}
      <section className="pt-16 pb-16">
        <NewsRow title="Newsroom" cards="grey" icon={<NewsroomIcon />} />
      </section>

      {/* Governance bandı: ana sayfadaki Company bandının aynısı, farklı renk — 170° tek çizgisel gradyan
          (turkuaz → mavi → çivit → lacivert), ortada 144px ince kurum (Bank) simgesi; içerik hafif yukarıda. Bandın tamamı Governance'a gider */}
      <Link
        href="/company/governance"
        aria-label="Governance"
        className="flex flex-col items-center px-8 pt-10 pb-[72px] text-center text-white"
        style={{ background: "linear-gradient(170deg, #5fd0d6 0%, #2f9fd9 10%, #2a4fc2 50%, #1a2a7a 100%)" }}
      >
        <Bank size={144} weight="thin" aria-hidden="true" className="max-md:h-28 max-md:w-28" />
        <h2 className="mt-2 text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] max-md:text-[32px]">How VARL is governed.</h2>
        <p className="mt-3 max-w-[680px] text-[15px] font-normal leading-[1.4] text-white">
          Learn how decisions are made and who is accountable for them: our board and leadership, the committees that
          oversee safety, ethics, and research integrity, how we handle conflicts of interest, and what we publish
          about our work. You&apos;ll also find our policies, reports, and how to raise a concern.
        </p>
      </Link>
    </main>
  );
}
