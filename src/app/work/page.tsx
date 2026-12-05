import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowUpRight,
  BatteryChargingVertical,
  Carrot,
  Cpu,
  GlobeHemisphereWest,
  Heart,
  PintGlass,
  RocketLaunch,
} from "@phosphor-icons/react/dist/ssr";
import { menu, slug } from "@/components/header-data";

export const metadata: Metadata = { title: "Work — VARL" };

// Alt başlıklar header menüsüyle aynı kaynaktan
const work = menu.find((m) => m.href === "/work")!;

// Bant ışık renkleri: Human pembesiyle (#ff0a54) aynı doygunluk/parlaklık ailesinde, her alanın kendi tonu
const accents: Record<string, string> = {
  Human: "#ff0a54",
  AI: "#3478f6",
  Energy: "#22d35a",
  Water: "#0a9bff",
  Food: "#ffb00a",
  Earth: "#0ad1a0",
  Space: "#7a3cff",
};

// Bant metinleri: alan adı, açıklama ve bağlantı. Yerleşim menü sırasından türetilir.
const copy: Record<string, { text: string }> = {
  Human: {
    text:
      "Your body is uniquely yours. The way we understand it should be, too. We look at human biology as a whole, from genes and cells to organs and the signals that change over time, to understand what makes you who you are. Our goal isn’t only to see what’s happening today, but to better understand the problems that still have no answers, make them solvable, and push the boundaries of what may be possible for the human body.",
  },
  AI: {
    text:
      "We’re working toward a single, safe superintelligence. One model that can learn across fields, make discoveries, and continue its own development. Our goal is the last model we need to build: an intelligence that can keep advancing, help solve problems beyond our reach, and bring new possibilities to everyday life.",
  },
  Energy: {
    text:
      "Energy powers almost everything we do. But producing it still asks too much of the world around us. We’re pursuing something better. Abundant, dependable energy with far fewer compromises. From fusion to the systems that can make it useful at scale, we’re taking on one of humanity’s oldest limits. For a future where energy is no longer defined by scarcity, dependence, or constant tradeoffs.",
  },
  Water: {
    text:
      "Water makes life possible. But access to clean, reliable water is still harder than it should be in too many places. We believe that can change. We’re developing better ways to purify, reuse, and recover water from sources we can’t fully rely on today. The goal is simple. Wherever you are, water shouldn’t be the limit.",
  },
  Food: {
    text:
      "Good food can feel simple. Growing enough of it for billions of people isn’t. We’re finding ways to grow more with less water, less land, and less energy. From how plants grow to how food is produced, we’re rethinking the whole system. Because growing more shouldn’t have to mean taking more from the world.",
  },
  Earth: {
    text:
      "Earth is our home. But the systems that keep it livable are under strain. We’re developing new ways to build more resilient cities, healthier ecosystems, and infrastructure that uses resources more wisely. Because moving forward shouldn’t mean leaving the planet we live on behind.",
  },
  Space: {
    text:
      "Curiosity has no boundary. Neither should we. We’re developing new ways to understand the universe, our own world, and everything we still don’t know between them. Because sometimes the most important answers come from looking farther.",
  },
};

// Alan simgeleri (SF Symbols fill mantığı): üst bantta kendi renginde küçük, bantlarda büyük ve zeminden koyu
const icons: Record<string, Icon> = {
  Human: Heart,
  AI: Cpu,
  Energy: BatteryChargingVertical,
  Water: PintGlass,
  Food: Carrot,
  Earth: GlobeHemisphereWest,
  Space: RocketLaunch,
};
const tilt: Record<string, string> = { Energy: "rotate-[30deg]" }; // pil çapraz

// Kaydırmayla belirme sınıfı: ilk bant (Human) sayfa açılırken zaten görünür, animasyon almaz
const reveal = (item: string, cls: "reveal" | "reveal-icon") => (item === "Human" ? "" : cls);

export default function Work() {
  return (
    // Açık modda sayfa zemini en açık renk (beyaz); bantlar gri. Koyu modda site zemini
    <main className="bg-white pb-6 [[data-theme=dark]_&]:bg-transparent">
      {/* Header altı bant: header'ın 3 katı (126px); Work alt başlıkları ortada yan yana, simge üstte, ad altta */}
      <nav aria-label="Work areas" className="flex h-[126px] items-center gap-8 overflow-x-auto px-6 md:justify-center md:gap-10 lg:gap-16 bg-[#f7f7f9] [[data-theme=dark]_&]:bg-[#1d1d1f]">
        {work.items.map((item) => {
          const Glyph = icons[item];
          return (
            <Link
              key={item}
              href={`/work/${slug(item)}`}
              className="group flex shrink-0 flex-col items-center gap-2.5 text-[13px] font-medium tracking-[-0.01em] text-text-secondary transition-colors duration-200 hover:text-text-strong"
            >
              <Glyph weight="fill" size={44} aria-hidden="true" className={tilt[item]} style={{ color: accents[item] }} />
              {item}
            </Link>
          );
        })}
      </nav>

      {/* Hero: tam genişlik, kısa bant; fotoğraf alt tarafa göre kırpılır */}
      <section>
        <div className="relative h-[520px] w-full overflow-hidden bg-[#ececee] text-white [[data-theme=dark]_&]:bg-[#161618]">
          <Image src="/photos/work.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[center_80%]" />
          {/* Hafif karartma: yazı okunsun */}
          <div aria-hidden="true" className="absolute inset-0 bg-black/25" />

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center [text-shadow:0_1px_2px_rgba(0,0,0,0.2),0_4px_24px_rgba(0,0,0,0.15)]">
            <h1 className="text-[56px] font-semibold leading-[1.05] tracking-[-0.03em]">
              For life.
              <br />
              And everything it depends on.
            </h1>
            <p className="mt-6 max-w-[640px] text-[19px] font-[350] leading-snug text-white/90">
              The systems that sustain life are deeply connected. So is our work. We look at what limits them today and
              what could make them work better tomorrow.
            </p>
          </div>
        </div>
      </section>

      {/* Alan bantları: sıra değişse de yazı ve simge her bantta yer değiştirir. */}
      <section className="mt-3 flex flex-col gap-3 px-3">
        {work.items.map((item, index) => {
          const Glyph = icons[item];
          const textOnRight = index % 2 === 1;
          return (
            <div
              key={item}
              id={slug(item)}
              // overflow-clip, view() animasyonunun sayfa kaydırmasını izlemesini korur.
              className="overflow-clip rounded-[28px] bg-[#f5f5f7] text-left [[data-theme=dark]_&]:bg-[#1d1d1f]"
            >
              <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-6 py-14 md:min-h-[700px] md:grid-cols-2 md:gap-12 md:px-12 md:py-20 lg:gap-20 lg:px-16">
                <span
                  aria-hidden="true"
                  className={`flex min-w-0 items-center justify-center ${textOnRight ? "md:order-1" : "md:order-2"}`}
                  style={{ color: accents[item] }}
                >
                  <Glyph
                    weight="fill"
                    size={340}
                    className={`h-[200px] w-[200px] shrink-0 sm:h-[240px] sm:w-[240px] md:h-[280px] md:w-[280px] lg:h-[340px] lg:w-[340px] ${reveal(item, "reveal-icon")} ${tilt[item] ?? ""}`}
                  />
                </span>
                {copy[item] && (
                  <div className={`mx-auto w-full min-w-0 max-w-[480px] md:mx-0 ${reveal(item, "reveal")} ${textOnRight ? "md:order-2 md:justify-self-end" : "md:order-1 md:justify-self-start"}`}>
                    <h2 className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-text-strong md:text-[56px] lg:text-[72px]">{item}</h2>
                    <p className="mt-6 text-[16px] font-[350] leading-[1.55] text-text-secondary md:leading-snug">{copy[item].text}</p>
                    <Link
                      href={`/work/${slug(item)}`}
                      className="group mt-6 flex items-center gap-1 text-[15px] font-medium text-blue"
                    >
                      Explore {item}
                      <ArrowUpRight
                        size={14}
                        weight="bold"
                        className="transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

    </main>
  );
}
