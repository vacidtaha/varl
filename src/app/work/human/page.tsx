import type { Metadata, Viewport } from "next";
import { Heart } from "@phosphor-icons/react/dist/ssr";
import HeroTitle from "@/components/hero-title";
import HeroCopy from "./hero-copy";
import HeroViewport from "./hero-viewport";
import DigitalTwin from "./digital-twin";
import KnowingRow from "./knowing-row";
import LifeCards from "./life-cards";
import PatientStories from "./patient-stories";
import OurSolution from "./our-solution";
import FailedDrugs from "./failed-drugs";
import FocusAreas from "./focus-areas";
import Reveal from "@/components/reveal";
import styles from "./human.module.css";

export const metadata: Metadata = { title: "Human — VARL" };

// Human is edge-to-edge; safe areas are handled by the header and opening content.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Kalp atışı ritmi: tık–tık, hafif es, tık–tık. Dört kalp aynı döngüyü izler; her biri kendi gecikmesiyle vurur
const BEAT_MS = 6000; // döngü: her vuruş ~3 sn'de açılıp söner; iki çift, çiftler 3 sn arayla
const BEAT_DELAYS = [0, 800, 3000, 3800]; // çift içi 0,8 sn, çiftler arası ~2,2 sn es

export default function Human() {
  return (
    <main className={`${styles.page} bg-white pb-6 [[data-theme=dark]_&]:bg-black`}>
      {/* Hero: header'ın (48px) altına uzanır — header bu sayfada "hero" temasında (header-data.ts), en üstte şeffaf */}
      <section className={`${styles.heroSection} -mt-[48px]`}>
        <HeroViewport
          className={`${styles.hero} relative h-[108svh] w-full overflow-hidden rounded-b-[40px]`}
          // Zemin: #ff0a54; yukarı doğru çok hafif açılır
          style={{
            background:
              "linear-gradient(to top, #ff0a54 0%, #ff0a54 45%, #ff2f6a 100%)",
          }}
        >
          {/* Arkada, ortada: dolu kalp atış gibi açılıp silinir (tık–tık, bekle) */}
          <div
            aria-hidden="true"
            className={`${styles.heartWaves} pointer-events-none absolute inset-0 flex items-center justify-center text-white`}
          >
            {BEAT_DELAYS.map((delay) => (
              <Heart
                key={delay}
                weight="fill"
                // Tam boyu ekran genişliğine yakın
                // opacity-0: animasyon başlamadan önce (ilk yükleme, gecikme süresi) görünmez
                className="absolute h-[95vw] w-[95vw] opacity-0 will-change-[transform,opacity]"
                // Kısa yol (animation) ile uzun yol (animationDelay) karışmasın: hepsi uzun yol
                style={{
                  animationName: "heart-ripple",
                  animationDuration: `${BEAT_MS}ms`,
                  animationIterationCount: "infinite",
                  animationDelay: `${delay}ms`,
                }}
              />
            ))}
          </div>

          {/* Üstte: logo + Human, altında slogan — ekranda sabit, hero'nun yarısına kadar solar */}
          <HeroTitle top="clamp(140px, 26vh, 236px)" className={styles.heroTitle}>
            <div className="px-5 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.15),0_4px_24px_rgba(0,0,0,0.12)]">
              {/* Başlığın üstünde beyaz dolu kalp */}
              <Heart
                weight="fill"
                size={96}
                aria-hidden="true"
                className="mx-auto mb-6 max-md:mb-4 max-md:h-16 max-md:w-16"
              />
              <h1 className={`${styles.heroName} flex items-baseline justify-center gap-6 text-[88px] leading-none font-semibold max-md:gap-3 max-md:text-[44px]`}>
                <span className="tracking-[-0.06em]">VARL</span>
                <span className="tracking-[-0.03em]">Human</span>
              </h1>
              <p className={`${styles.heroTagline} mt-4 text-[44px] font-[450] leading-tight tracking-[-0.02em] text-white/95 max-md:text-[24px]`}>
                Welcome to medicine that knows you.
              </p>
            </div>
          </HeroTitle>
          <span className={styles.openingEnd} data-human-opening-end aria-hidden="true" />

          {/* Altta: başlık + açıklama, ortada; kaydırırken hafif yukarı çıkar */}
          <HeroCopy className={`${styles.heroCopy} absolute inset-x-0 bottom-40 mx-auto max-w-[780px] text-center text-white max-md:bottom-16 max-md:px-6 [text-shadow:0_1px_2px_rgba(0,0,0,0.12)]`}>
            <h2 className="text-[40px] font-semibold leading-tight tracking-[-0.02em] max-md:text-[30px]">
              Treat the person.
              <br />
              Not the average.
            </h2>
            <p className="mt-5 text-[19px] font-normal leading-snug text-white/90 max-md:text-[15px]">
              Your body is uniquely yours. The way we understand it should be,
              too. We look beyond a diagnosis to see the whole person. Our aim
              is to turn a deeper understanding of your biology into treatments
              designed for you and new ways to restore what disease or injury
              has taken away. Because knowing more is only the beginning. What
              matters is making more of life possible.
            </p>
          </HeroCopy>
        </HeroViewport>
      </section>

      {/* Bilmek başka, değiştirebilmek başka: dört fotoğraf kartıyla kayan sıra */}
      <KnowingRow />

      {/* Neden yapıyoruz: Apple Environment tipografisi — siyah zemin, ortada iki satır büyük başlık; ilk satır
          fosforlu kalem gibi kırmızı yuvarlak zeminle vurgulu, ikinci satır düz. Üstte küçük başlık. Zemin siyah */}
      <section
        aria-labelledby="why-heading"
        className={`${styles.why} bg-white pt-36 pb-20 text-center text-text-strong max-md:px-5 max-md:pt-24 max-md:pb-14 [[data-theme=dark]_&]:bg-black`}
      >
        <Reveal threshold={0.5}>
          <p className="text-[21px] font-semibold tracking-[-0.01em] max-md:text-[17px]">
            Why we do this
          </p>
          <h2
            id="why-heading"
            className="mx-auto mt-3 text-[80px] font-semibold leading-[1.12] tracking-[-0.035em] max-md:text-[44px]"
          >
            <span
              className="inline-block rounded-[22px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
              style={{
                boxDecorationBreak: "clone",
                WebkitBoxDecorationBreak: "clone",
              }}
            >
              More days
            </span>
            <br />
            together.
          </h2>
        </Reveal>
      </section>

      {/* Dört editoryal kart: tek renk zemin, çizgisel sembol, bir cümle; altında açıklama */}
      <LifeCards />

      {/* Onların gözünden: kırmızı şeritli başlık + hikâye kaydırıcısı */}
      <PatientStories />

      {/* Boşa giden milyarlar, eksik resim, yaklaşımımız; başarısız ilaç adayları çarkı */}
      <FailedDrugs />

      {/* Çözümümüz: sorunlardan çözüme; ardından dijital ikiz sahnesi */}
      <OurSolution />

      {/* Kaydırmayla ilerleyen video: ekran boyunda yapışkan */}
      <DigitalTwin />

      {/* Odak alanlarımız: başlık + kısa açıklama; maddeler (onkoloji, beyin hasarı…) sonra gelecek */}
      <section
        aria-labelledby="focus-heading"
        className={`${styles.focusIntro} bg-white pt-8 pb-14 text-text-strong max-md:pb-10 [[data-theme=dark]_&]:bg-black`}
      >
        <div className="mx-auto w-[min(976px,100vw-2*var(--edge))] text-center">
          <Reveal threshold={0.4}>
            <h2
              id="focus-heading"
              className="text-[56px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[32px]"
            >
              <span
                className="inline-block rounded-[18px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
                style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
              >
                Where we focus.
              </span>
            </h2>
          </Reveal>
          <Reveal threshold={0.3} delay={80}>
            <p className="mx-auto mt-10 max-w-[760px] text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:mt-7 max-md:text-[17px]">
              Behind every one of these is a moment someone remembers. The scan that changed a family’s year. The
              word a doctor said slowly. The morning a hand didn’t move the way it used to. We chose these areas
              because they hold the most waiting, and the most to give back.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Odak alanları: beş kart, yatay sıra */}
      <FocusAreas />

    </main>
  );
}
