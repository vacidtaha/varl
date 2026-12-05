"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/* Kaydırmaya bağlı yumuşatma (Apple ease-out) */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => 1 - (1 - k) ** 3;
const seg = (p: number, a: number, b: number) => ease(clamp01((p - a) / (b - a)));

/* Zemin: Apple Careers takım sayfasının bakır gradyanı, ekran görüntüsünden örneklenen renklerle.
   Sol üstte pas-turuncu ışık (#722e1d), ortaya doğru koyu kestane, sağ yarı neredeyse siyah (#160b09),
   sağ altta çok hafif sıcak bir dönüş (#3b1a11). Diyagonal bant + iki yumuşak radyal. */
export const BG = [
  "radial-gradient(ellipse 55% 70% at 0% 8%, rgba(122,52,30,0.95) 0%, rgba(122,52,30,0) 65%)",
  "radial-gradient(ellipse 40% 45% at 100% 100%, rgba(70,32,20,0.9) 0%, rgba(70,32,20,0) 70%)",
  "linear-gradient(118deg, #5e2416 0%, #3d170e 38%, #1c0c09 66%, #150a08 100%)",
].join(", ");
/* Başlık yazısı: Apple'ın bakır yazısı — üstte açık şeftali, altta koyu bakır; yazıya kırpılır */
export const INK = "linear-gradient(180deg, #f9c4a8 0%, #f2a887 48%, #d27d5a 100%)";

/**
 * Careers girişi (Apple Careers takım sayfası): ekran boyunda yapışkan sahne, 3 kaydırma aşaması.
 * 1) Gradyan zemin, ortada büyük gradyanlı "Careers at VARL".
 * 2) Kaydırınca yazı sabit kalır; iki satırın ortasında ince bir yarık belirir, önce dikey sonra yatay açılıp tam ekrana büyür.
 * 3) Büyümenin ortasında merkezde beyaz başlık belirir ve fotoğrafla birlikte alt hizasına iner.
 * Tüm katmanlar tek bir yumuşatılmış kaydırma oranından, her karede JS ile sürülür (CSS geçişi yok, geri sarılabilir).
 */
export default function CareersIntro() {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const staticLayout = window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)");
    let sp = -1;
    let raf = 0;
    let inView = false;

    const progress = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? clamp01(-r.top / total) : 0;
    };

    const tick = () => {
      raf = 0;
      if (staticLayout.matches) return;
      const raw = progress();
      if (sp < 0) sp = raw;
      const diff = raw - sp;
      sp = Math.abs(diff) < 0.00005 ? raw : sp + diff * 0.22;
      const p = sp;

      // 1) Başlık tamamen sabit: hareket etmez, solmaz; büyüyen fotoğraf onu örter (Apple)
      // 2) Fotoğraf: iki satırın tam ortasında kâğıt inceliğinde geniş bir yarık olarak belirir (60vw × 1.5vh),
      //    önce boyu (yukarı-aşağı), sonra eni açılarak gradyanın ve yazının üstüne tam ekrana büyür
      const show = seg(p, 0.04, 0.09);
      const grow = seg(p, 0.08, 0.8);
      if (card.current) {
        const h = 1.5 + (100 - 1.5) * grow; // vh: dikey açılma baştan
        const w = 26 + (100 - 26) * grow * grow; // vw: en, geç ve yavaş genişler
        card.current.style.opacity = String(show);
        card.current.style.width = `${w}vw`;
        card.current.style.height = `${h}vh`;
        card.current.style.borderRadius = `${24 * (1 - grow)}px`;
      }
      // 3) Alt başlık: fotoğraf büyümesinin ortasında (0.42) kartın merkezinde belirir ve büyümeyle birlikte
      //    aşağı, alt hizasına iner (0.42–0.82); dikey konum kart yüksekliğinin %50 → %76'sı
      const lIn = seg(p, 0.42, 0.56);
      const lMove = seg(p, 0.42, 0.82);
      if (line.current) {
        line.current.style.opacity = String(lIn);
        line.current.style.top = `${50 + 26 * lMove}%`;
      }

      if (inView || sp !== raw) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (staticLayout.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) onScroll();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    staticLayout.addEventListener("change", onScroll);
    onScroll();
    return () => {
      staticLayout.removeEventListener("change", onScroll);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section data-company-section="careers-intro" aria-label="Careers" className="bg-[#0b0b0d] text-white">
      {/* Uzun bölüm: 260vh kaydırma; sahne ekrana yapışık. Gradyan sahnenin üstünde: ekranla birlikte durur, kaymaz */}
      <div data-company-careers-scroll ref={wrap} className="relative" style={{ height: "260vh" }}>
        <div data-company-careers-scene className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden" style={{ background: BG }}>
          {/* 1) Büyük gradyanlı başlık */}
          <h2
            data-company-careers-title
            className="absolute px-8 text-center text-[144px] font-semibold leading-[1.18] tracking-[-0.045em] max-md:text-[64px]"
            style={{
              backgroundImage: INK,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Careers
            <br />
            at VARL
          </h2>

          {/* 2) Fotoğraf kartı: küçükten tam ekrana */}
          <div
            ref={card}
            data-company-careers-photo
            className="relative z-10 overflow-hidden will-change-[width,height]"
            style={{ width: "26vw", height: "1.5vh", opacity: 0, borderRadius: 24 }}
          >
            <Image src="/photos/careers-hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
            {/* Yazı okunurluğu için alttan hafif karartma */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
            {/* 3) Alt başlık */}
            <p
              ref={line}
              data-company-careers-caption
              className="absolute inset-x-0 -translate-y-1/2 px-8 text-center text-[80px] font-semibold leading-[1.04] tracking-[-0.035em] max-md:px-5 max-md:text-[34px] [text-shadow:0_2px_28px_rgba(0,0,0,0.4)]"
              style={{ opacity: 0, top: "50%" }}
            >
              Extraordinary companies
              <br />
              are run by extraordinary people.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
