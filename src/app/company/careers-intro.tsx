"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/* Kaydırmaya bağlı yumuşatma (Apple ease-out) */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => 1 - (1 - k) ** 3;
const seg = (p: number, a: number, b: number) => ease(clamp01((p - a) / (b - a)));
const smoothRange = (p: number, a: number, b: number) => {
  const k = clamp01((p - a) / (b - a));
  return k * k * (3 - 2 * k);
};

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
  const scene = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const stage = scene.current;
    if (!el || !stage) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let travel = 1;
    let smoothed = -1;
    let raf = 0;
    let lastTime = 0;
    let inView = false;

    // The stage and scroll track use stable viewport units on mobile. Safari's
    // expanding/collapsing browser bars never change this progress denominator.
    const progress = () => clamp01(-el.getBoundingClientRect().top / travel);
    const paint = (p: number) => {
      const photo = card.current;
      const caption = line.current;
      if (!photo || !caption) return;
      if (mobile.matches) {
        const grow = smoothRange(p, 0.10, 0.78);
        const captionIn = smoothRange(p, 0.66, 0.84);
        // Reveal a fixed-size image through an expanding window. Its layout and
        // crop stay stable; mobile never animates width or height each frame.
        photo.style.opacity = String(smoothRange(p, 0.04, 0.10));
        photo.style.clipPath = `inset(${49 * (1 - grow)}% ${18 * (1 - grow)}% round ${22 * (1 - grow)}px)`;
        photo.style.setProperty("--careers-image-scale", String(1.06 - 0.06 * grow));
        caption.style.opacity = String(captionIn);
        caption.style.transform = `translateY(${18 * (1 - captionIn)}px)`;
        if (title.current) title.current.style.opacity = String(1 - smoothRange(p, 0.18, 0.34));
      } else {
        // Keep the original desktop composition and timing.
        const grow = seg(p, 0.08, 0.8);
        photo.style.opacity = String(seg(p, 0.04, 0.09));
        photo.style.width = `${26 + 74 * grow * grow}vw`;
        photo.style.height = `${1.5 + 98.5 * grow}vh`;
        photo.style.borderRadius = `${24 * (1 - grow)}px`;
        caption.style.opacity = String(seg(p, 0.42, 0.56));
        caption.style.top = `${50 + 26 * seg(p, 0.42, 0.82)}%`;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (reduced.matches || document.hidden) return;
      const target = progress();
      if (smoothed < 0) smoothed = target;
      const elapsed = lastTime ? Math.min(64, now - lastTime) : 1000 / 60;
      lastTime = now;
      const alpha = mobile.matches ? 1 - Math.exp(-elapsed / 80) : 0.22;
      smoothed = Math.abs(target - smoothed) < 0.00005 ? target : smoothed + (target - smoothed) * alpha;
      paint(smoothed);
      // No perpetual animation loop: stop as soon as we have caught the scroll.
      if (inView && smoothed !== target) raf = requestAnimationFrame(tick);
      else lastTime = 0;
    };
    const schedule = () => {
      if (!reduced.matches && !document.hidden && !raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => { if (inView) schedule(); };
    const measure = () => {
      travel = Math.max(1, el.offsetHeight - stage.offsetHeight);
      schedule();
    };
    const reset = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
      smoothed = -1;
      card.current?.style.removeProperty("clip-path");
      card.current?.style.removeProperty("--careers-image-scale");
      title.current?.style.removeProperty("opacity");
      line.current?.style.removeProperty("transform");
      measure();
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
      } else if (inView) schedule();
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) schedule();
      else if (!reduced.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
        smoothed = progress();
        paint(smoothed);
      }
    });
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(stage);
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    mobile.addEventListener("change", reset);
    reduced.addEventListener("change", reset);
    reset();
    return () => {
      io.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      mobile.removeEventListener("change", reset);
      reduced.removeEventListener("change", reset);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section data-company-section="careers-intro" aria-label="Careers" className="bg-[#0b0b0d] text-white">
      {/* Uzun bölüm: 260vh kaydırma; sahne ekrana yapışık. Gradyan sahnenin üstünde: ekranla birlikte durur, kaymaz */}
      <div data-company-careers-scroll ref={wrap} className="relative" style={{ height: "260vh" }}>
        <div ref={scene} data-company-careers-scene className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden" style={{ background: BG }}>
          {/* 1) Büyük gradyanlı başlık */}
          <h2
            ref={title}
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
            className="relative z-10 overflow-hidden"
            style={{ width: "26vw", height: "1.5vh", opacity: 0, borderRadius: 24 }}
          >
            <Image src="/photos/careers-hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
            {/* Yazı okunurluğu için alttan hafif karartma */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
            {/* 3) Alt başlık */}
            <p
              ref={line}
              data-company-careers-caption
              className="absolute inset-x-0 md:-translate-y-1/2 px-8 text-center text-[80px] font-semibold leading-[1.04] tracking-[-0.035em] max-md:px-5 max-md:text-[34px] [text-shadow:0_2px_28px_rgba(0,0,0,0.4)]"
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
