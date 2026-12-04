"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";

/** Kaydırma oranı (0–1) → video zamanı (sn). Noktalar arasında doğrusal geçiş; aynı zamanlı iki nokta = bekleme */
export type Keyframe = { at: number; time: number };

/** Video kutusunun dönüşüm aşaması: `at`tan itibaren `over` penceresinde (oran, varsayılan %8) kayma (vw) ve ölçek hedefine gider */
export type Stage = { at: number; vw?: number; scale?: number; over?: number };

/** Kaydırmaya bağlı geçişler için yumuşatma: hızlı başlar, yavaş oturur (Apple'ın ease-out'u) */
export const ease = (k: number) => 1 - (1 - k) ** 3;

/**
 * Videonun yanında beliren açıklama. Üç biçim:
 * - ölçü: dikey çizgi (top→bottom, video %'si) + yanında etiket; çizgi ortadan iki yöne açılır
 * - metin (`body`): başlık + paragraf bloğu
 * - işaret (`point`): videodaki bir noktadan yana uzanan yatay çizgi + ucunda etiket
 * `anchor: "screen"` → x ekran genişliğinin %'si ve öğe videoyla değil ekranla hizalanır (video ekrandan taşsa da kırpılmaz)
 */
export type Annotation = {
  from: number; // görünmeye başladığı oran
  build: number; // belirme animasyonunun sürdüğü kaydırma payı (oran)
  to: number; // kaybolmaya başladığı oran (Infinity: sonuna kadar kalır)
  side: "left" | "right";
  x: number; // yatay konum (%): ölçü çizgisi / metin bloğu kenarı / işaret çizgisinin dış ucu
  top?: number; // ölçü çizgisinin başı (%) — baş hizası
  bottom?: number; // ölçü çizgisinin sonu (%) — ayak hizası
  label: string; // \n ile satır kırılır
  gradient?: string; // etiket için CSS gradyanı (yazıya kırpılır)
  body?: string; // metin bloğu paragrafı
  point?: { x: number; y: number }; // işaret çizgisinin videodaki hedef noktası (video %'si)
  anchor?: "video" | "screen";
  y?: number; // metin bloğunun dikey merkezi (%), varsayılan 50
  keepLine?: boolean; // `to`dan sonra yalnızca etiket solar, çizgiler kalır
  lineTo?: number; // bu orandan sonra çizgi geldiği gibi geri çekilir
  lineOver?: number; // geri çekilme penceresi (oran), varsayılan 0.03
  fade?: number; // solma penceresi (oran), varsayılan 0.05
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const timeAt = (p: number, kf: Keyframe[]) => {
  if (p <= kf[0].at) return kf[0].time;
  for (let i = 1; i < kf.length; i++) {
    const a = kf[i - 1];
    const b = kf[i];
    if (p <= b.at) {
      const u = b.at === a.at ? 1 : (p - a.at) / (b.at - a.at);
      return a.time + (b.time - a.time) * u;
    }
  }
  return kf[kf.length - 1].time;
};

const gradientStyle = (g?: string) =>
  g
    ? {
        backgroundImage: g,
        WebkitBackgroundClip: "text" as const,
        backgroundClip: "text" as const,
        color: "transparent",
      }
    : undefined;

/**
 * Kaydırmayla sürülen video (Apple ürün sayfalarındaki gibi). Bölüm uzun (`lengthVh`), ekran boyunda yapışkan bir
 * sahne. Kaydırma oranı `keyframes` ile video zamanına çevrilir; böylece video bekletilebilir, ilerletilebilir, tekrar
 * bekletilebilir. Başlık görünürken video küçük durur; `titleTo`da başlık solar ve video tam ekran yüksekliğine büyür.
 * Video her karesi anahtar kare olacak şekilde kodlanmalı (ffmpeg -g 1), aksi hâlde arama gecikir.
 */
export default function ScrollVideo({
  src,
  poster,
  title,
  titleTo,
  titleGrow = 0.06,
  shift,
  onFrame,
  overlay,
  lengthVh = 300,
  keyframes,
  annotations = [],
  className = "",
}: {
  src: string;
  poster?: string;
  title?: string;
  titleTo?: number; // başlık bu kaydırma oranından sonra solar (varsayılan: kalır)
  titleGrow?: number; // başlık solarken videonun tam boya büyüme penceresi (oran)
  shift?: Stage[]; // sırayla: her aşamada video `vw` kadar kayar ve `scale` oranına gelir (yanlara yazıya yer açar)
  onFrame?: (p: number, video: DOMRect) => void; // her karede: kaydırma oranı + videonun ekran kutusu (özel katmanlar için)
  overlay?: ReactNode; // ekrana bağlı katmana eklenecek özel öğeler
  lengthVh?: number;
  keyframes?: Keyframe[];
  annotations?: Annotation[];
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const dir = useRef<1 | -1>(1); // son kaydırma yönü: 1 aşağı, -1 yukarı (atla düğmesi buna göre karar verir)
  const notes = useRef<(HTMLDivElement | null)[]>([]);
  const inViewRef = useRef(false); // sahne ekranda mı (kaynak değişimi ekranda yapılmaz, kare atlaması olmasın)

  // Video kaynağı: dosyanın tamamı arka planda belleğe alınır (blob); kaydırma anındaki her arama bellekten döner,
  // ağ gecikmesi kaydırmaya yansımaz. Blob gelmeden sahneye yaklaşılırsa eskisi gibi ağdan akıtılır
  useEffect(() => {
    const el = wrap.current;
    const v = video.current;
    if (!el || !v) return;
    let blobUrl: string | null = null;
    let cancelled = false;
    const ctrl = new AbortController();

    const switchToBlob = () => {
      if (!blobUrl || v.src === blobUrl) return;
      const t = v.currentTime;
      v.src = blobUrl;
      if (t > 0) v.currentTime = t;
    };

    fetch(src, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        if (cancelled) return;
        blobUrl = URL.createObjectURL(b);
        // Sahne ekrandayken kaynak değiştirmek kareyi karartır: ekran dışına çıkınca geçilir
        if (!inViewRef.current) switchToBlob();
      })
      .catch(() => {
        if (!cancelled && !v.getAttribute("src")) v.src = src;
      });

    // Sahneye 1,5 ekran kala blob hazır değilse ağdan başla; sahneden çıkınca bekleyen blob varsa ona geç
    const near = new IntersectionObserver(
      (entries) => {
        const on = entries[entries.length - 1].isIntersecting;
        if (on && !blobUrl && !v.getAttribute("src")) v.src = src;
        if (!on && blobUrl) switchToBlob();
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(el);

    return () => {
      cancelled = true;
      ctrl.abort();
      near.disconnect();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [src]);

  useEffect(() => {
    const el = wrap.current;
    const v = video.current;
    if (!el || !v) return;

    // Kaydırma oranı yumuşatılır (Apple'ın "scrub" gecikmesi): tekerlek adımları ve trackpad sıçramaları yazıya ve
    // videoya aynı yumuşaklıkla geçer; tüm katmanlar tek bir yumuşatılmış orandan sürülür
    let sp = -1;
    let raf = 0;
    let seeking = false;
    let seekStarted = 0;
    let inView = false;

    const progress = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? clamp01(-r.top / total) : 0;
    };

    // Video ekrana yapışıkken header çekilir (ülke paneliyle aynı mekanizma: html[data-overlay]), bitince geri gelir
    let pinned = false;
    const syncHeader = () => {
      const r = el.getBoundingClientRect();
      const now = r.top <= 0 && r.bottom >= window.innerHeight;
      if (now === pinned) return;
      pinned = now;
      if (now) document.documentElement.dataset.overlay = "true";
      else delete document.documentElement.dataset.overlay;
      // Sahne yapışıkken sağ üstte "atla" düğmesi
      if (skip.current) {
        skip.current.style.opacity = now ? "1" : "0";
        skip.current.style.pointerEvents = now ? "auto" : "none";
      }
    };

    // Ekrana bağlı işaret çizgileri: hedef nokta video kutusundan, dış uç ekran genişliğinden hesaplanır
    const placeCallout = (a: Annotation, box: HTMLElement) => {
      if (!a.point || a.anchor !== "screen") return;
      const vr = v.getBoundingClientRect();
      const dotX = vr.left + (a.point.x / 100) * vr.width;
      const dotY = vr.top + (a.point.y / 100) * vr.height;
      const edge = (a.x / 100) * window.innerWidth;
      box.style.top = `${dotY}px`;
      box.style.left = `${Math.min(edge, dotX)}px`;
      box.style.width = `${Math.abs(dotX - edge)}px`;
    };

    // `build` payı içinde çizgi çizilir (0→%60), nokta hemen belirir, etiket %20→%60, paragraf %40→%90 arasında
    const syncNotes = (p: number) => {
      annotations.forEach((a, i) => {
        const box = notes.current[i];
        if (!box) return;
        placeCallout(a, box);
        const u = clamp01((p - a.from) / Math.max(a.build, 0.0001));
        // Solma: doğrusal değil, ease ile (önce hızlı, sonra yumuşak biter)
        const fadeOut =
          a.to === Infinity
            ? 1
            : 1 - ease(clamp01((p - a.to) / (a.fade ?? 0.05)));
        const lineFade = a.keepLine ? 1 : fadeOut;
        // Geri çekilme: ölçü çizgisinde origin ortada olduğu için iki uçtan ortaya toplanır
        const retract =
          a.lineTo === undefined
            ? 0
            : ease(clamp01((p - a.lineTo) / (a.lineOver ?? 0.03)));
        const draw = ease(clamp01(u / 0.6)) * (1 - retract);

        const lineEl = box.querySelector<HTMLElement>("[data-line]");
        if (lineEl) {
          lineEl.style.transform =
            lineEl.dataset.axis === "x" ? `scaleX(${draw})` : `scaleY(${draw})`;
        }
        const dot = box.querySelector<HTMLElement>("[data-dot]");
        if (dot) dot.style.opacity = String(clamp01(u / 0.15) * lineFade);
        box.querySelectorAll<HTMLElement>("[data-tick]").forEach((t) => {
          t.style.opacity = String(
            clamp01((u - 0.5) / 0.15) * lineFade * (1 - clamp01(retract / 0.3)),
          );
        });
        const labelEl = box.querySelector<HTMLElement>("[data-label]");
        if (labelEl) {
          const k = ease(clamp01((u - 0.2) / 0.4)) * fadeOut;
          labelEl.style.opacity = String(k);
          labelEl.style.transform = `translateY(${(1 - k) * 8}px)`;
        }
        const bodyEl = box.querySelector<HTMLElement>("[data-body]");
        if (bodyEl) {
          const k = ease(clamp01((u - 0.4) / 0.5)) * fadeOut;
          bodyEl.style.opacity = String(k);
          bodyEl.style.transform = `translateY(${(1 - k) * 10}px)`;
        }
        box.style.opacity = String(lineFade);
        // Görünmeyen not boyamadan tamamen çıkar: opaklığı 0 olan gradyan yazı katmanları GPU'da eski karelerini
        // bırakabiliyor (hızlı kaydırmada "soluk takılı kalan" yazılar). Çizgisi kalan notlar çizgi çekilene dek görünür
        const gone = fadeOut <= 0 && (!a.keepLine || retract >= 1);
        box.style.visibility = p < a.from || gone ? "hidden" : "visible";
      });
    };

    const tick = () => {
      raf = 0;
      if (!v.duration) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const raw = progress();
      // İlk karede doğrudan yerleş (sayfa ortadan yüklendiğinde geriden gelmesin). Sonra uyarlamalı yumuşatma:
      // fark küçükken her karede %22 yaklaş (scrub hissi); fark büyüdükçe katsayı 1'e gider ki hızlı kaydırmada
      // aradaki yazılar tek tek "ziyaret edilip" soluk soluk yanıp sönmesin. Bölüm ekranda değilse doğrudan otur.
      if (sp < 0 || !inView) sp = raw;
      const diff = raw - sp;
      // |diff| 0 → 0.22; |diff| ≈ %0.65 (≈27vh) ve üstü → 1 (anında)
      const k = Math.min(1, 0.22 + Math.abs(diff) * 120);
      sp = Math.abs(diff) < 0.00005 ? raw : sp + diff * k;
      const p = sp;
      const time = keyframes ? timeAt(p, keyframes) : p * v.duration;
      // Bekçi: `seeked` gelmezse (tarayıcı aynı kareye aramayı yutabilir) kilidi aç
      if (seeking && performance.now() - seekStarted > 250) seeking = false;
      // Başlık görünürken video küçük durur (üstte başlığa yer kalır); başlık solarken video tam boya büyür
      if (titleTo !== undefined || shift?.length) {
        const k =
          titleTo === undefined ? 1 : ease(clamp01((p - titleTo) / titleGrow));
        if (heading.current && titleTo !== undefined) {
          const ho = 1 - ease(clamp01((p - titleTo) / (titleGrow / 2)));
          heading.current.style.opacity = String(ho);
          heading.current.style.visibility = ho > 0 ? "visible" : "hidden";
        }
        // Aşamalar sırayla uygulanır: her biri önceki hedeften kendi hedefine yumuşak geçer
        let sx = 0;
        let end = 1;
        for (const st of shift ?? []) {
          const ks = ease(clamp01((p - st.at) / (st.over ?? 0.08)));
          if (st.vw !== undefined) sx += (st.vw - sx) * ks;
          if (st.scale !== undefined) end += (st.scale - end) * ks;
        }
        if (stage.current) {
          stage.current.style.transform = `translate(${sx}vw, ${(1 - k) * 4}vh) scale(${(0.78 + 0.22 * k) * end})`;
        }
      }
      syncNotes(p);
      onFrame?.(p, v.getBoundingClientRect());
      if (!seeking && Math.abs(v.currentTime - time) > 1 / 60) {
        seeking = true;
        seekStarted = performance.now();
        v.currentTime = time;
      }
      // Bölüm ekrandayken döngü sürekli çalışır: kaydırma ne kadar hızlı olsa da durum her karede yeniden hesaplanır
      if (inView || sp !== raw) raf = requestAnimationFrame(tick);
    };

    const onSeeked = () => {
      seeking = false;
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) dir.current = y > lastY ? 1 : -1;
      lastY = y;
      syncHeader();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Kayıtlar toplu gelebilir (hızlı çık–gir): en son durumu al, ilkini değil
    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      inViewRef.current = inView;
      if (inView) onScroll();
    });
    io.observe(el);

    v.addEventListener("seeked", onSeeked);
    v.addEventListener("loadedmetadata", onScroll, { once: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      io.disconnect();
      v.removeEventListener("seeked", onSeeked);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      if (pinned) delete document.documentElement.dataset.overlay;
    };
  }, [keyframes, annotations, titleTo, titleGrow, shift, onFrame]);

  const setNote = (i: number) => (n: HTMLDivElement | null) => {
    notes.current[i] = n;
  };

  const renderLabel = (a: Annotation, size: string) => (
    <p
      data-label
      className={`w-max max-w-full ${size} font-semibold leading-[1.05] tracking-[-0.03em] whitespace-pre-line ${
        a.side === "left" ? "text-right" : "text-left"
      }`}
      style={{ opacity: 0, ...gradientStyle(a.gradient) }}
    >
      {a.label}
    </p>
  );

  /* Metin bloğu: başlık + paragraf, dikeyde ortalı. Videoya bağlıysa çizgi hizasından 24px içeride durur;
     ekrana bağlıysa genişliği kenara kadar kalan alanla sınırlanır (taşıp kırpılmaz) */
  const renderText = (a: Annotation, i: number) => {
    const screen = a.anchor === "screen";
    const room = a.side === "left" ? a.x : 100 - a.x;
    return (
      <div
        key={i}
        ref={setNote(i)}
        aria-hidden="true"
        className={`pointer-events-none absolute -translate-y-1/2 ${
          a.side === "left" ? "-translate-x-full text-right" : "text-left"
        }`}
        style={{
          top: `${a.y ?? 50}%`,
          left: screen
            ? `${a.x}%`
            : `calc(${a.x}% ${a.side === "left" ? "-" : "+"} 24px)`,
          width: screen ? `min(600px, calc(${room}vw - 48px))` : 600,
          opacity: 0,
          visibility: "hidden",
        }}
      >
        {renderLabel(a, screen ? "text-[44px]" : "text-[62px]")}
        <p
          data-body
          className={`font-normal text-white/88 ${screen ? "mt-5 text-[19px] leading-[1.45]" : "mt-7 text-[24px] leading-[1.45]"}`}
          style={{ opacity: 0 }}
        >
          {a.body}
        </p>
      </div>
    );
  };

  /* İşaret çizgisi: videodaki noktadan yana uzanır; konumu her karede JS hesaplar (placeCallout) */
  const renderCallout = (a: Annotation, i: number) => (
    <div
      key={i}
      ref={setNote(i)}
      aria-hidden="true"
      className="pointer-events-none absolute h-0"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <span
        data-dot
        className={`absolute -top-[5px] h-[10px] w-[10px] rounded-full bg-white ${
          a.side === "left" ? "-right-[5px]" : "-left-[5px]"
        }`}
        style={{ opacity: 0 }}
      />
      <span
        data-line
        data-axis="x"
        className={`absolute top-0 left-0 h-px w-full bg-white/70 ${
          a.side === "left" ? "origin-right" : "origin-left"
        }`}
        style={{ transform: "scaleX(0)" }}
      />
      <div
        className={`absolute top-1/2 -translate-y-1/2 ${
          a.side === "left" ? "right-full mr-6" : "left-full ml-6"
        }`}
      >
        {renderLabel(a, "text-[36px]")}
      </div>
    </div>
  );

  /* Ölçü çizgisi: baş–ayak arası dikey çizgi, uçlarda bedene doğru kısa çizgiler, dışta etiket */
  const renderMeasure = (a: Annotation, i: number) => (
    <div
      key={i}
      ref={setNote(i)}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: `${a.x}%`,
        top: `${a.top ?? 0}%`,
        height: `${(a.bottom ?? 100) - (a.top ?? 0)}%`,
        opacity: 0,
        visibility: "hidden",
      }}
    >
      <span
        data-line
        className="absolute top-0 left-0 h-full w-px origin-center bg-white/70"
        style={{ transform: "scaleY(0)" }}
      />
      {(["top", "bottom"] as const).map((pos) => (
        <span
          key={pos}
          data-tick
          className="absolute h-px w-12 bg-white/70"
          style={{
            [pos]: 0,
            [a.side === "left" ? "left" : "right"]: 0,
            opacity: 0,
            transition: `opacity 200ms ${EASE}`,
          }}
        />
      ))}
      <div
        className={`absolute top-1/2 -translate-y-1/2 ${a.side === "left" ? "right-6" : "left-6"}`}
      >
        {renderLabel(a, "text-[72px]")}
      </div>
    </div>
  );

  const renderNote = (a: Annotation, i: number) =>
    a.point
      ? renderCallout(a, i)
      : a.body
        ? renderText(a, i)
        : renderMeasure(a, i);

  return (
    <section className={`bg-black text-white ${className}`}>
      {/* Üst siyah boşluk: hero ile bitişik durmasın */}
      <div className="h-24" />

      <div ref={wrap} className="relative" style={{ height: `calc(${lengthVh}vh * var(--scene-scale, 1))` }}>
        {/* Yapışkan sahne: video ekran boyunda, taşan kenarlar kırpılır */}
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
          {/* Atla: sahne yapışıkken sağ üstte belirir. Aşağı inerken basılırsa sahnenin sonuna, yukarı çıkarken
              basılırsa sahnenin başının üstüne (önceki bölüme) geçer */}
          <button
            ref={skip}
            type="button"
            aria-label="Skip"
            onClick={() => {
              const el = wrap.current;
              if (!el) return;
              const r = el.getBoundingClientRect();
              const top =
                dir.current === -1
                  ? r.top + window.scrollY - window.innerHeight
                  : r.bottom + window.scrollY;
              window.scrollTo({ top, behavior: "smooth" });
            }}
            className="absolute top-6 right-6 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-[opacity,background-color] duration-300 hover:bg-white/20"
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <X size={14} weight="bold" />
          </button>
          {/* Başlık üstte, videonun üzerine biner (yer kaplamaz) */}
          {title && (
            <h2
              ref={heading}
              className="absolute top-0 left-0 z-10 w-full pt-16 text-center text-[48px] font-semibold leading-none tracking-[-0.03em] max-md:px-6 max-md:text-[32px]"
            >
              {title}
            </h2>
          )}

          {/* Video kutusu: videoya bağlı açıklamalar bu kutunun yüzdeleriyle konumlanır ve videoyla birlikte ölçeklenir */}
          <div
            ref={stage}
            className="relative h-full"
            style={
              titleTo !== undefined
                ? {
                    transform: "translateY(4vh) scale(0.78)",
                    willChange: "transform",
                  }
                : undefined
            }
          >
            <video
              ref={video}
              poster={poster}
              muted
              playsInline
              preload="auto"
              className="h-full w-auto max-w-none"
            />
            <div className="contents max-md:hidden">
              {annotations.map((a, i) =>
                a.anchor === "screen" ? null : renderNote(a, i),
              )}
            </div>
          </div>

          {/* Ekrana bağlı katman: video ekrandan taşsa da bu öğeler kırpılmaz */}
          <div className="pointer-events-none absolute inset-0 max-md:hidden">
            {annotations.map((a, i) =>
              a.anchor === "screen" ? renderNote(a, i) : null,
            )}
            {overlay}
          </div>
        </div>
      </div>

      {/* Sahnenin metni: masaüstünde yalnızca ekran okuyucu için (görsel katmanlar aria-hidden); mobilde katmanlar
          gizli olduğu için sahnenin altında düz, okunur bir akış olarak gösterilir */}
      {annotations.length > 0 && (
        <div className="flex flex-col gap-10 px-6 pt-6 pb-10 md:sr-only">
          {annotations
            .filter((a) => a.body)
            .map((a, i) => (
              <div key={i}>
                <p className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em]" style={gradientStyle(a.gradient)}>
                  {a.label.replace(/\n/g, " ")}
                </p>
                <p className="mt-3 text-[16px] leading-[1.45] text-white/85">{a.body}</p>
              </div>
            ))}
        </div>
      )}

      {/* Alt siyah boşluk */}
      <div className="h-24" />
    </section>
  );
}
