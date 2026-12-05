"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import MobileDigitalTwin from "./mobile-digital-twin";
import ScrollVideo, {
  clamp01,
  ease,
  type Annotation,
  type Keyframe,
} from "@/components/scroll-video";

const PINK = "linear-gradient(180deg, #ff5c8a 0%, #ff0a54 100%)";
const YELLOW = "#ffd60a";
const RED = "#ff453a"; // başarısız simülasyon durumları

// Video karelerinden ölçülen konumlar (video kutusunun yüzdesi)
const TUMOR = { x: 42.0, y: 45.5 }; // 14. sn (tümör kütlesinin merkezi; kare üzerinde ölçüldü)
const HEART = { x: 56.2, y: 57.2 }; // 20. sn (kalbin merkezi)
// 25. sn: yan yana 11 figür; yatay merkezleri ve baş hizası
const FIGURES = [
  5.5, 14.5, 23.6, 32.6, 41.0, 49.9, 59.0, 68.0, 77.0, 85.6, 94.6,
];
const FIG_TOP = 24.2;
const FIG_BOTTOM = 79.9;

/**
 * Zaman çizelgesi. Tüm anlar vh cinsinden yazılır, `f` ile kaydırma oranına çevrilir. Kural (Apple'ın kaydırma
 * sahneleri gibi): video yalnızca ekranda yazı yokken ilerler; yazı 100vh'de belirir, en az 120vh okunur, 60vh'de
 * solar; aynı bölgede bir yazı tamamen silinmeden yenisi başlamaz.
 */
const LENGTH_VH = 4200;
// Kaydırma oranı (bölüm yüksekliği − 1 ekran) üzerinden hesaplanır; vh değerleri gerçek kaydırmayla birebir olsun
const f = (vh: number) => vh / (LENGTH_VH - 100);
const BUILD = f(100); // metin belirme payı
const FADE = f(60); // metin solma payı
const LINE = f(60); // bağlantı çizgisi çizim payı
const OPEN = f(50); // not açılma payı

// Video hareketleri (bekleme → ilerleme → bekleme)
const V1 = [f(200), f(360)]; // 0 → 5 sn
const V2 = [f(820), f(1080)]; // 5 → 14 sn
const V3 = [f(1960), f(2120)]; // 14 → 20 sn
const V4 = [f(2920), f(3100)]; // 20 → 25 sn
const V5 = [f(3720), f(3960)]; // 25 → 37 sn
const KEYFRAMES: Keyframe[] = [
  { at: 0, time: 0 },
  { at: V1[0], time: 0 },
  { at: V1[1], time: 5 },
  { at: V2[0], time: 5 },
  { at: V2[1], time: 14 },
  { at: V3[0], time: 14 },
  { at: V3[1], time: 20 },
  { at: V4[0], time: 20 },
  { at: V4[1], time: 25 },
  { at: V5[0], time: 25 },
  { at: V5[1], time: 37 },
  { at: 1, time: 37 },
];

const TITLE_TO = f(760); // "As yours as you are." solar, başlık solar, video tam boya büyür
const SIM_HIT = f(1900); // umut veren simülasyon bulunur
const P5 = f(2860); // ekrandaki yazılar silinir; video 25. saniyeye gider
const P6 = f(3660); // denek etiketleri silinir; video 37. saniyeye gider

// Simülasyon notu aşamaları
const SIM = {
  lineFrom: f(1400), // tümörden aşağı, sonra sola giden bağlantı çizgisi
  openFrom: f(1460), // not açılır: "Treatment simulations"
  countFrom: f(1540), // sayaç: 1, 2… hızlanarak binlere
  countTo: SIM_HIT,
  outAt: f(2620), // kalpten çizgi çıkarken sarı not silinir
  total: 3185,
};
const FAIL_STATES = ["Ineffective", "Failed", "No response", "Failed", "Toxic"];

// Kalp notu: dördüncü sağ açıklama okunurken; P5'te silinir
const HEART_BOX = { lineFrom: f(2620), openFrom: f(2680) };

// Paralel denekler (25. sn): üstte açıklama, altta çizgiyle bağlı etiketler; biraz kaydırınca karar: ortadaki geçer,
// diğerleri başarısız; P6'da hepsi silinir
const CLOSING = { from: f(3130) };
const FIGS = { from: f(3180), stagger: f(12), first: 10236 };
const VERDICT = { at: f(3500), over: OPEN };
const PASS_INDEX = 5; // ortadaki figür
const GREEN = "#30d158";

const NOTES: Annotation[] = [
  // Ölçü 1 (ilk kare): "Your body." — video ilerlemeye başlarken solar
  {
    from: f(20),
    build: f(90),
    to: V1[0],
    fade: FADE,
    side: "left",
    x: 33,
    top: 1.8,
    bottom: 95.4,
    label: "Your body.",
    gradient: "linear-gradient(180deg, #e8e8ed 0%, #48484a 100%)",
  },
  // Ölçü 2 (5. sn): video dururken tamamlanır; etiket solar, çizgi kalır ve TITLE_TO'da geri çekilir
  {
    from: f(240),
    build: f(120),
    to: f(460),
    fade: FADE,
    lineTo: TITLE_TO,
    lineOver: BUILD,
    side: "right",
    x: 66,
    top: 1.8,
    bottom: 95.4,
    label: "Your biological twin.\nIn a virtual world.",
    gradient: PINK,
    keepLine: true,
  },
  // Metin (5. sn): ölçü etiketi tamamen silindikten sonra aynı yerde
  {
    from: f(530),
    build: BUILD,
    to: TITLE_TO,
    fade: FADE,
    side: "right",
    x: 66,
    label: "As yours as you are.",
    gradient: PINK,
    body: "How your body looks is only part of the story. Our biological twin approach brings the information from your body together in a digital model that's unique to you. To explore how it works, what's changing, and what different interventions could mean for you. Because the goal isn't to build a copy of you. It's to open new possibilities for you.",
  },
  // Tümör işareti (14. sn): çizgi ekranın %28'ine kadar, etiket solunda (ekrana bağlı; video taşsa da kırpılmaz)
  {
    from: f(1150),
    build: f(80),
    to: P5,
    fade: FADE,
    side: "left",
    anchor: "screen",
    x: 28,
    point: TUMOR,
    label: "Stage IV lung cancer",
  },
  // Sağ açıklama 1
  {
    from: f(1230),
    build: BUILD,
    to: f(1450),
    fade: FADE,
    side: "right",
    anchor: "screen",
    x: 70,
    y: 40,
    label: "Seeing the problem\nis the start.",
    gradient: PINK,
    body: "Knowing where a tumor is matters. But why it developed there, how it interacts with the tissue around it, and what it might respond to are part of the story too. That's why we look closer. Not just to find the problem, but to understand where we can begin for you.",
  },
  // Sağ açıklama 2: simülasyon sürerken; umut veren bulununca solar
  {
    from: f(1560),
    build: BUILD,
    to: SIM_HIT,
    fade: FADE,
    side: "right",
    anchor: "screen",
    x: 70,
    y: 40,
    label: "Not every option\nis an answer.",
    gradient: PINK,
    body: "One approach may not change the problem enough. That's important information too. Sometimes a different target is needed, sometimes a different intervention, and sometimes a solution that hasn't been developed yet. What we want to explore on the model isn't only what shows promise. It's also where we need to look for another way.",
  },
  // Sağ açıklama 3 (20. sn): video durduğunda
  {
    from: V3[1],
    build: BUILD,
    to: f(2340),
    fade: FADE,
    side: "right",
    anchor: "screen",
    x: 70,
    y: 38,
    label: "We study a part.\nWe consider\nthe whole.",
    gradient: PINK,
    body: "Looking closely shouldn't mean losing sight of the rest. To understand change in one region, the other characteristics of your body have to be taken into account. Our personal model approach exists to study these relationships together. To see not only what can be treated, but what needs to be protected.",
  },
  // Sağ açıklama 4: okunurken kalpten çizgi çıkar; P5'te silinir
  {
    from: f(2420),
    build: BUILD,
    to: P5,
    fade: FADE,
    side: "right",
    anchor: "screen",
    x: 70,
    y: 38,
    label: "One result doesn't\ntell the whole story.",
    gradient: PINK,
    body: "Shrinking a tumor matters. But so does what happens in the rest of your body. An approach can act on its target while causing an unwanted change somewhere else. That's why we want to explore not only how effective it could be, but what it could cost you. So that easing one problem doesn't grow another.",
  },
  // Kapanış (37. sn): figür ekranı doldururken solunda
  {
    from: f(3990),
    build: BUILD,
    to: Infinity,
    side: "left",
    anchor: "screen",
    x: 33,
    y: 46,
    label: "So it means something\nin your life.",
    gradient: PINK,
    body: "A more detailed model isn't the goal in itself. What matters is what this understanding could one day change in your life. Breathing more easily. Regaining a function that was lost. Being able to plan for the future again. That's where we look as we develop the biological twin approach. Beyond the model, your life.",
  },
];

const SIM_W = 340; // simülasyon notu genişliği (sol köşe, sağa hizalı)
const HEART_W = 340; // kalp notu genişliği (sağ köşe, sola hizalı)
const EDGE = 0.06; // köşe payı (ekran genişliğinin oranı)
const CLOSING_W = 640;

/**
 * Human sayfası: kaydırmayla sürülen "dijital ikiz" sahnesi. Ölçü/işaret çizgileri ve metinler ScrollVideo'nun
 * açıklama sistemiyle; simülasyon notu, kalp notu, figür etiketleri ve kapanış metni burada, her karede doğrudan
 * DOM'a yazılarak sürülür.
 */
function DesktopDigitalTwin() {
  const simPath = useRef<SVGPathElement>(null);
  const simBox = useRef<HTMLDivElement>(null);
  const simNo = useRef<HTMLParagraphElement>(null);
  const simState = useRef<HTMLParagraphElement>(null);
  const simNote = useRef<HTMLParagraphElement>(null);

  const heartPath = useRef<SVGPathElement>(null);
  const heartBox = useRef<HTMLDivElement>(null);

  const figs = useRef<(HTMLDivElement | null)[]>([]);
  const figStates = useRef<(HTMLParagraphElement | null)[]>([]);
  const figSpinners = useRef<(HTMLSpanElement | null)[]>([]);
  const ticks = useRef<(SVGPathElement | null)[]>([]);
  const baseline = useRef<SVGRectElement>(null);
  const figLayer = useRef<SVGSVGElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const closing = useRef<HTMLDivElement>(null);

  const onFrame = useCallback((p: number, vr: DOMRect) => {
    const px = (x: number) => vr.left + (x / 100) * vr.width;
    const py = (y: number) => vr.top + (y / 100) * vr.height;
    const drawPath = (
      el: SVGPathElement | null,
      d: string,
      from: number,
      build: number,
    ) => {
      if (!el) return;
      el.setAttribute("d", d);
      const len = el.getTotalLength();
      const k = ease(clamp01((p - from) / build));
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len * (1 - k)}`;
    };
    const openBox = (
      el: HTMLDivElement | null,
      from: number,
      build: number,
      out = 1,
    ) => {
      if (!el) return;
      const k = ease(clamp01((p - from) / build));
      el.style.opacity = String(k * out);
      el.style.transform = `translateY(${(1 - k) * 10}px)`;
      el.style.visibility = k * out > 0 ? "visible" : "hidden";
    };

    /* Simülasyon notu: sol köşede, kanser etiketinin altında; çizgi tümörden aşağı, sonra sola notun sağ kenarına */
    if (simBox.current) {
      const left = EDGE * window.innerWidth;
      const top = py(TUMOR.y) + 96;
      simBox.current.style.left = `${left}px`;
      simBox.current.style.top = `${top}px`;
      drawPath(
        simPath.current,
        `M ${px(TUMOR.x)} ${py(TUMOR.y)} V ${top + 10} H ${left + SIM_W + 20}`,
        SIM.lineFrom,
        LINE,
      );
      // Kalp çizgisi başlarken not ve bağlantı çizgisi birlikte silinir
      const out = 1 - ease(clamp01((p - SIM.outAt) / FADE));
      openBox(simBox.current, SIM.openFrom, OPEN, out);
      if (simPath.current) {
        simPath.current.style.opacity = String(out);
        simPath.current.style.visibility = out > 0 && p >= SIM.lineFrom ? "visible" : "hidden";
      }

      // Sayaç: yavaş başlar (1, 2 okunur), sonra hızla binlere. Son simülasyon umut verici → sarı
      const q = clamp01((p - SIM.countFrom) / (SIM.countTo - SIM.countFrom));
      const n = q === 0 ? 0 : Math.max(1, Math.round(SIM.total * q * q * q));
      const hit = q >= 1;
      const no = n === 0 ? "" : n.toLocaleString("en-US");
      const state = hit
        ? "Promising"
        : n === 0
          ? ""
          : n === 1
            ? "Ineffective"
            : n === 2
              ? "Failed"
              : FAIL_STATES[Math.floor(n / 23) % FAIL_STATES.length];
      if (simNo.current && simNo.current.textContent !== no) {
        simNo.current.textContent = no;
      }
      if (simState.current && simState.current.textContent !== state) {
        simState.current.textContent = state;
      }
      // Başarısız denemeler kırmızı, umut veren sarı (sayı da sarıya döner)
      const color = hit ? YELLOW : RED;
      if (simState.current && simState.current.style.color !== color) {
        simState.current.style.color = color;
        if (simNo.current) simNo.current.style.color = hit ? YELLOW : "#fff";
      }
      if (simNote.current) {
        const k = ease(clamp01((p - SIM_HIT) / OPEN));
        simNote.current.style.opacity = String(k);
        simNote.current.style.maxHeight = `${k * 48}px`;
      }
    }

    /* Kalp notu: sağ köşede; çizgi kalpten aşağı, sonra sağa notun sol kenarına. P5'te silinir */
    if (heartBox.current) {
      const left = window.innerWidth * (1 - EDGE) - HEART_W;
      const top = py(HEART.y) + 120;
      heartBox.current.style.left = `${left}px`;
      heartBox.current.style.top = `${top}px`;
      drawPath(
        heartPath.current,
        `M ${px(HEART.x)} ${py(HEART.y)} V ${top + 10} H ${left - 20}`,
        HEART_BOX.lineFrom,
        LINE,
      );
      const out = 1 - ease(clamp01((p - P5) / FADE));
      openBox(heartBox.current, HEART_BOX.openFrom, OPEN, out);
      if (heartPath.current) {
        heartPath.current.style.opacity = String(out);
        heartPath.current.style.visibility = out > 0 && p >= HEART_BOX.lineFrom ? "visible" : "hidden";
      }
    }

    /* Paralel denekler: üstte açıklama; altta figürlerden inen çizgiler, uçları solan taban çizgisi ve etiketler */
    const figIn = ease(clamp01((p - FIGS.from) / BUILD));
    const figOut = 1 - ease(clamp01((p - P6) / FADE));
    const base = py(FIG_BOTTOM) + 44;
    if (baseline.current) {
      baseline.current.setAttribute("y", `${base}`);
      baseline.current.setAttribute("width", `${window.innerWidth}`);
    }
    if (figLayer.current) {
      figLayer.current.style.opacity = String(figIn * figOut);
      figLayer.current.style.visibility = figIn * figOut > 0 ? "visible" : "hidden";
    }
    const verdict = ease(clamp01((p - VERDICT.at) / VERDICT.over));
    FIGURES.forEach((cx, i) => {
      const x = px(cx);
      const k = ease(clamp01((p - FIGS.from - i * FIGS.stagger) / BUILD));
      const t = ticks.current[i];
      if (t) {
        t.setAttribute("d", `M ${x} ${py(FIG_BOTTOM) + 8} V ${base}`);
        t.style.opacity = String(k);
      }
      const el = figs.current[i];
      if (!el) return;
      el.style.left = `${x}px`;
      el.style.top = `${base + 18}px`;
      el.style.opacity = String(k * figOut);
      el.style.visibility = k * figOut > 0 ? "visible" : "hidden";
      el.style.transform = `translate(-50%, ${(1 - k) * 8}px)`;
      // Karar: ortadaki geçer (yeşil), diğerleri başarısız (kırmızı); halkalar durur
      const st = figStates.current[i];
      const sp = figSpinners.current[i];
      if (st) {
        const pass = i === PASS_INDEX;
        const label =
          verdict > 0 ? (pass ? "Passed" : "Failed") : "Testing";
        if (st.textContent !== label) {
          st.textContent = label;
          st.style.color =
            verdict > 0 ? (pass ? GREEN : RED) : "rgba(255,255,255,0.45)";
        }
        if (sp) sp.style.opacity = String(1 - verdict);
      }
    });
    if (caption.current) {
      const text =
        verdict > 0
          ? "1 of 48,000+ parallel simulations passed."
          : "9 of 48,000+ simulations running in parallel.";
      if (caption.current.textContent !== text)
        caption.current.textContent = text;
      caption.current.style.left = `${window.innerWidth / 2}px`;
      caption.current.style.top = `${base + 96}px`;
      caption.current.style.opacity = String(figIn * figOut);
      caption.current.style.visibility = figIn * figOut > 0 ? "visible" : "hidden";
    }

    /* Üst açıklama: figürlerin başlarının üstünde, ortada */
    if (closing.current) {
      closing.current.style.left = `${window.innerWidth / 2 - CLOSING_W / 2}px`;
      closing.current.style.top = `${py(FIG_TOP) - 36 - closing.current.offsetHeight}px`;
      openBox(closing.current, CLOSING.from, BUILD, figOut);
    }
  }, []);

  const boxClass = "absolute text-white";

  return (
    <ScrollVideo
      src="/videos/insan-v2.mp4"
      title="Meet your digital twin."
      titleTo={TITLE_TO}
      titleGrow={f(160)}
      // 14. saniyeye yaklaşırken video başlangıç boyutuna (0.78) iner ve sonuna kadar öyle kalır: yanlarda yazıya yer
      // açılır, akciğer sağdaki metnin altına girmez, sahne boyunca tek bir ölçek değişimi daha olur
      shift={[{ at: f(1000), scale: 0.78, over: f(200) }]}
      lengthVh={LENGTH_VH}
      keyframes={KEYFRAMES}
      annotations={NOTES}
      onFrame={onFrame}
      overlay={
        <>
          {/* Bağlantı çizgileri: ekran koordinatlarında, her karede yeniden çizilir */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="1"
            strokeLinejoin="round"
          >
            <path ref={simPath} />
            <path ref={heartPath} />
          </svg>

          {/* Simülasyon notu (sol köşe, sağa hizalı): küçük etiket, büyük sayı, durum, sonuç */}
          <div
            ref={simBox}
            aria-hidden="true"
            className={`${boxClass} text-right`}
            style={{
              width: SIM_W,
              opacity: 0,
              visibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <p className="text-[17px] font-medium text-white/55">
              Treatment simulations
            </p>
            <p
              ref={simNo}
              className="mt-2 min-h-[64px] text-[64px] font-semibold leading-none tracking-[-0.04em] tabular-nums"
            />
            <p
              ref={simState}
              className="mt-2 min-h-[28px] text-[24px] font-semibold leading-none tracking-[-0.02em]"
            />
            <p
              ref={simNote}
              className="overflow-hidden text-[17px] leading-[1.3] text-white/70"
              style={{ opacity: 0, maxHeight: 0 }}
            >
              <span className="block pt-3">
                Eligible for advanced simulation.
              </span>
            </p>
          </div>

          {/* Kalp notu (sağ köşe, sola hizalı) */}
          <div
            ref={heartBox}
            aria-hidden="true"
            className={boxClass}
            style={{
              width: HEART_W,
              opacity: 0,
              visibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <p className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em]">
              The promising treatment led to heart failure.
            </p>
            <p className="mt-3 text-[17px] text-white/55">
              Scenario set aside.
            </p>
          </div>

          {/* Denek çizgileri: figürlerden inen kısa çizgiler + uçları ekran dışına solan taban çizgisi */}
          <svg
            ref={figLayer}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
            strokeWidth="1"
            style={{ opacity: 0 }}
          >
            <defs>
              <linearGradient id="twin-baseline" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.18" stopColor="#fff" stopOpacity="0.5" />
                <stop offset="0.82" stopColor="#fff" stopOpacity="0.5" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Taban çizgisi: 1px yüksekliğinde dikdörtgen (sıfır yükseklikli çizgide gradyan çalışmaz) */}
            <rect ref={baseline} x="0" height="1" fill="url(#twin-baseline)" />
            {FIGURES.map((_, i) => (
              <path
                key={i}
                ref={(n) => {
                  ticks.current[i] = n;
                }}
                stroke="rgba(255,255,255,0.5)"
                style={{ opacity: 0 }}
              />
            ))}
          </svg>

          {/* Denek etiketleri: taban çizgisinin altında; uçtaki iki figür etiketsiz (çizgi zaten ekran dışına solar) */}
          {FIGURES.map((_, i) => {
            const edge = i === 0 || i === FIGURES.length - 1;
            return (
              <div
                key={i}
                ref={(n) => {
                  figs.current[i] = n;
                }}
                aria-hidden="true"
                className="absolute w-max text-center text-white"
                style={{ opacity: 0, visibility: "hidden", willChange: "transform, opacity" }}
              >
                {!edge && (
                  <>
                    <div className="flex items-center justify-center gap-2.5">
                      <span
                        ref={(n) => {
                          figSpinners.current[i] = n;
                        }}
                        className="inline-block h-[14px] w-[14px] shrink-0 animate-spin rounded-full border-[1.5px] border-white/25 border-t-white/90"
                      />
                      <span className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
                        {(FIGS.first + i - 1).toLocaleString("en-US")}
                      </span>
                    </div>
                    <p
                      ref={(n) => {
                        figStates.current[i] = n;
                      }}
                      className="mt-1.5 text-[13px] font-medium leading-none text-white/45"
                    >
                      Testing
                    </p>
                  </>
                )}
              </div>
            );
          })}
          <p
            ref={caption}
            aria-hidden="true"
            className="absolute w-max -translate-x-1/2 text-[15px] text-white/45"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            9 of 48,000+ simulations running in parallel.
          </p>

          {/* Üst açıklama (denekler bölümü) */}
          <div
            ref={closing}
            aria-hidden="true"
            className="absolute text-center text-white"
            style={{
              width: CLOSING_W,
              opacity: 0,
              visibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <p
              className="text-[44px] font-semibold leading-[1.05] tracking-[-0.03em]"
              style={{
                backgroundImage: PINK,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              Not limited to ready answers.
            </p>
            <p className="mt-5 text-[17px] leading-[1.45] text-white/80">
              When the existing options aren&apos;t enough, the question
              changes: what else could be developed for you? We don&apos;t think
              of the biological twin approach only as a way to compare treatment
              options. We&apos;re designing it to help develop new treatment
              candidates, starting from how the disease works in you. Not just
              to show more options, but to bring a better one to light.
            </p>
          </div>
        </>
      }
    />
  );
}


const MOBILE_TWIN_QUERY = "(max-width: 767px)";
const MOBILE_NOTES = NOTES.flatMap((note) => note.body ? [{ label: note.label, body: note.body }] : []);

function subscribeToViewport(onChange: () => void) {
  const query = window.matchMedia(MOBILE_TWIN_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getViewportSnapshot() {
  return window.matchMedia(MOBILE_TWIN_QUERY).matches;
}

function getServerViewportSnapshot() {
  return null;
}

export default function DigitalTwin() {
  const mobile = useSyncExternalStore<boolean | null>(subscribeToViewport, getViewportSnapshot, getServerViewportSnapshot);

  // The reading version is the server fallback. Never mount the desktop video's
  // fetch/scrub effects before the actual viewport is known.
  return mobile === false ? <DesktopDigitalTwin /> : <MobileDigitalTwin notes={MOBILE_NOTES} />;
}
