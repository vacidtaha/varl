import type { Metadata } from "next";
import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowUpRight,
  BatteryChargingVertical,
  Carrot,
  Brain,
  GlobeHemisphereWest,
  Heart,
  PintGlass,
  RocketLaunch,
} from "@phosphor-icons/react/dist/ssr";
import { menu, slug } from "@/components/header-data";
import styles from "./work.module.css";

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
  AI: Brain,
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
    <main className={styles.page}>
      <nav aria-label="Work areas" className={styles.areaNav}>
        <div className={styles.areaNavInner}>
          {work.items.map((item) => {
            const Glyph = icons[item];
            return (
              <Link key={item} href={`/work/${slug(item)}`} className={styles.areaNavLink}>
                <Glyph weight="fill" size={36} aria-hidden="true" className={tilt[item]} style={{ color: accents[item] }} />
                <span>{item}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <section className={styles.hero} aria-labelledby="work-title">
        <h1 id="work-title">
          For life.
          <span>And everything it depends on.</span>
        </h1>
        <p>
          The systems that sustain life are deeply connected. So is our work. We look at what limits them today and
          what could make them work better tomorrow.
        </p>
      </section>

      <section className={styles.areas} aria-label="Our work">
        {work.items.map((item, index) => {
          const Glyph = icons[item];
          const textOnRight = index % 2 === 1;
          return (
            <article key={item} id={slug(item)} className={styles.area} aria-labelledby={`${slug(item)}-title`}>
              <div className={styles.areaInner} data-text-right={textOnRight}>
                <div aria-hidden="true" className={styles.areaVisual} style={{ color: accents[item] }}>
                  <Glyph weight="fill" size={320} className={`${styles.areaIcon} ${reveal(item, "reveal-icon")} ${tilt[item] ?? ""}`} />
                </div>
                {copy[item] && (
                  <div className={`${styles.areaCopy} ${reveal(item, "reveal")}`}>
                    <h2 id={`${slug(item)}-title`}>{item}</h2>
                    <p>{copy[item].text}</p>
                    <Link href={`/work/${slug(item)}`} className={styles.explore}>
                      Explore {item}
                      <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
