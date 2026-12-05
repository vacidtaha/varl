"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowsClockwise,
  CaretDown,
  CaretUp,
  Funnel,
  Graph,
  Heartbeat,
  Hourglass,
  MagnifyingGlass,
  Plant,
  PlusCircle,
  Scales,
  ShieldCheck,
  Target,
  X,
  type Icon,
} from "@phosphor-icons/react";

/* Zamanlama: Apple'ın bölüm geçişleri — tek, uzun, yumuşak eğri; her şey aynı sürede hareket eder, hiçbir şey
   ötekinden önce "bitmez". Yüksekliği/genişliği px olarak biz ölçüp sürüyoruz (auto → auto CSS'te animasyon almaz). */
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"; // Apple'ın "ease-out expo" ailesi: hızlı kalkar, uzun yumuşak oturur
const DUR = 640;
const ACCENT = "#30d158"; // Apple sistem yeşili

type Principle = { title: string; text: string; label: string; icons: [Icon, Icon] };

const principles: Principle[] = [
  {
    title: "Understand first. Then change.",
    text: "We don’t treat a problem by its visible outcome alone. We ask why it appears, what it’s connected to, and where else a change might reach. Where we don’t know, we don’t let assumptions stand in for facts. A better answer sometimes starts with a new idea, and sometimes with a question no one had asked yet.",
    label: "Understand, then change",
    icons: [Graph, MagnifyingGlass],
  },
  {
    title: "When the evidence changes, so do we.",
    text: "Having worked hard on an idea doesn’t make it right. Rather than fitting results to our expectations, we re-examine our expectations against the results. Letting go of an approach that isn’t working is part of making progress. What matters isn’t being right. It’s getting closer to the right answer.",
    label: "Evidence first",
    icons: [Scales, ArrowsClockwise],
  },
  {
    title: "Not more. Better.",
    text: "The solution to a complex problem isn’t always simple. But we don’t make unnecessary complexity part of the solution. Every piece of data, every step, every intervention has to earn its place. We build things to work better, not to look bigger. So we can do what’s needed, where it’s needed.",
    label: "Only what’s needed",
    icons: [Target, Funnel],
  },
  {
    title: "Safety isn’t added later.",
    text: "Progress in one place has consequences somewhere else, and we have to think about them. People’s health, their privacy, and the world we live in aren’t details to check at the end. They belong in the design from the first decision. When there’s real uncertainty, we don’t ignore it to keep a schedule. Stopping to reassess is part of the responsibility.",
    label: "Safe by design",
    icons: [ShieldCheck, Heartbeat],
  },
  {
    title: "Built to still work years from now.",
    text: "We don’t measure a decision only by how quickly it pays off. We favor knowledge and technologies that can still be tested, improved, and built on years later. Thinking long term doesn’t mean insisting on the same method forever. It means holding the goal steady while changing the path when we need to.",
    label: "Built to last",
    icons: [Hourglass, Plant],
  },
];

/**
 * Sol listedeki tek öğe. İki katmanı var: pill (⊕ + başlık, içerik kadar geniş) ve kart (başlık + açıklama, sütun kadar
 * geniş). Dış kutu ölçülen px değerleriyle genişlik/yükseklik/köşe animasyonu yapar; katmanlar üst üste çapraz solar.
 * Böylece pill → kart geçişi tek, kesintisiz bir hareket olur: kutu büyürken yazı içinde belirir.
 */
function Item({
  p,
  on,
  colWidth,
  dur,
  onSelect,
}: {
  p: Principle;
  on: boolean;
  colWidth: number;
  dur: number; // geçiş süresi (ms); ilk otomatik açılışta daha uzun
  onSelect: () => void;
}) {
  const pill = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  // Hedef ölçüyü katmanların doğal boyutundan al (kart katmanı sütun genişliğinde ölçülür)
  useLayoutEffect(() => {
    const el = on ? card.current : pill.current;
    if (!el) return;
    // Mobil: pill de sütun genişliğinde (dar ekranda ölçüm döngüye girmesin, uzun başlıklar satır kırsın)
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    const measure = () => setSize({ w: on || narrow ? colWidth : el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [on, colWidth]);

  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      tabIndex={on ? 0 : -1}
      onClick={onSelect}
      className={`relative block overflow-hidden text-left motion-reduce:transition-none ${
        on
          ? "bg-[#e8e8ed] [[data-theme=dark]_&]:bg-[#2c2c2e]"
          : "bg-[#e8e8ed] hover:bg-[#dedee3] [[data-theme=dark]_&]:bg-[#2c2c2e] [[data-theme=dark]_&]:hover:bg-[#3a3a3c]"
      }`}
      style={{
        width: size?.w,
        height: size?.h,
        // Köşe sabit (21px = pill yüksekliğinin yarısı): pill tam kapsül, kart yuvarlatılmış dikdörtgen.
        // Yarıçap animasyonu yok → büyürken ara karede "oval" oluşmaz
        borderRadius: 21,
        transition: `width ${dur}ms ${EASE}, height ${dur}ms ${EASE}, background-color 200ms`,
      }}
    >
      {/* Pill katmanı */}
      <span
        ref={pill}
        className="absolute top-0 left-0 flex items-center gap-2.5 px-4 py-2.5 text-[15px] font-medium whitespace-nowrap text-text-strong max-md:w-full max-md:whitespace-normal"
        style={{
          opacity: on ? 0 : 1,
          transform: on ? "translateY(-6px)" : "translateY(0)",
          transition: `opacity ${on ? 180 : 320}ms ${EASE} ${on ? 0 : 160}ms, transform ${dur}ms ${EASE}`,
        }}
      >
        <PlusCircle size={18} weight="regular" className="shrink-0 text-text-tertiary" aria-hidden="true" />
        {p.title}
      </span>
      {/* Kart katmanı: sütun genişliğinde, başlık cümlenin başında kalın */}
      <span
        ref={card}
        className="absolute top-0 left-0 block px-5 py-4 text-[15px] leading-[1.5] text-text-secondary"
        style={{
          width: colWidth || undefined,
          opacity: on ? 1 : 0,
          transform: on ? "translateY(0)" : "translateY(6px)",
          transition: `opacity ${on ? dur * 0.65 : 160}ms ${EASE} ${on ? dur * 0.22 : 0}ms, transform ${dur}ms ${EASE}`,
          pointerEvents: on ? "auto" : "none",
        }}
      >
        <span className="font-semibold text-text-strong">{p.title}</span> {p.text}
      </span>
    </button>
  );
}

/* Sağ panel içeriği: simge çifti + etiket. Yön bilgisine göre hafif dikey kayma; ayrılan içerik mutlak konumda solar */
function Face({ i, dir, leaving, dur }: { i: number; dir: 1 | -1; leaving: boolean; dur: number }) {
  const [A, B] = principles[i].icons;
  return (
    <div
      aria-hidden={leaving}
      className={`flex flex-col items-center motion-reduce:transition-none ${leaving ? "absolute inset-0 justify-center" : ""}`}
      style={{
        animation: `${leaving ? "principle-out" : "principle-in"} ${leaving ? 260 : dur}ms ${EASE} both`,
        ["--dy" as string]: `${dir * 14}px`,
      }}
    >
      <div className="flex items-end gap-10" style={{ color: ACCENT }}>
        <A size={176} weight="light" aria-hidden="true" className="max-md:h-[112px] max-md:w-[112px]" />
        <B size={150} weight="light" aria-hidden="true" className="mb-1 max-md:h-[96px] max-md:w-[96px]" />
      </div>
      <p className="mt-10 max-w-[420px] text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] text-text-strong max-md:mt-6 max-md:text-[26px]">
        {principles[i].label}
      </p>
    </div>
  );
}

/**
 * Principles: Apple "Tedarik Zincirinde İnovasyon" etkileşimli paneli.
 * Solda ilkeler pill olarak; seçilen, sütun genişliğinde bir metin kartına dönüşür. Sağda o ilkenin çizgi simgeleri
 * ve etiketi; eski ve yeni içerik üst üste çapraz solar (bekleme yok). Sol kenarda ↑/↓, sağ üstte × (katlar).
 */
export default function Principles() {
  // -1: henüz hiçbiri açık değil; panel ekrana kaydırılınca ilk madde kendiliğinden açılır
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(true);
  const [mobileActive, setMobileActive] = useState<number | null>(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [prev, setPrev] = useState<number | null>(null); // sağda solmakta olan eski içerik
  const prevTimer = useRef<number>(0);
  const listRef = useRef<HTMLDivElement>(null);
  const [colWidth, setColWidth] = useState(0);

  // Liste sütununun gerçek genişliği: kart katmanı buna göre ölçülür
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => setColWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(prevTimer.current), []);

  // İlk açılış: panelin üst kenarı ekranın alt %25'ine girer girmez tetiklenir, 350ms bekler (göz panele
  // yerleşsin), sonra ilk madde normalden yavaş (1.1 sn) açılır. Bir kez oynar.
  const [intro, setIntro] = useState(true);
  const dur = intro ? 1100 : DUR;
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => {
          setActive((a) => (a < 0 ? 0 : a));
          // Yavaş açılış bitince normal hıza dön
          window.setTimeout(() => setIntro(false), 1200);
        }, 350);
      },
      { threshold: 0, rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  const go = useCallback(
    (i: number) => {
      const next = Math.min(principles.length - 1, Math.max(0, i));
      if (next === active) return;
      setDir(next > active ? 1 : -1);
      setPrev(active >= 0 ? active : null);
      setActive(next);
      clearTimeout(prevTimer.current);
      prevTimer.current = window.setTimeout(() => setPrev(null), DUR);
    },
    [active],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      go(active - 1);
    }
  };

  const step =
    "flex h-8 w-8 items-center justify-center rounded-full bg-[#e8e8ed] text-text transition-colors duration-200 disabled:cursor-default disabled:opacity-30 enabled:cursor-pointer enabled:hover:bg-[#dcdce1] [[data-theme=dark]_&]:bg-[#2c2c2e] [[data-theme=dark]_&]:enabled:hover:bg-[#3a3a3c]";

  return (
    <section data-company-section="principles" aria-labelledby="principles-heading" className="py-28">
      {/* Sağ panel geçiş kareleri: yeni içerik --dy kadar öteden yumuşak gelir, eski tersine sönüp gider */}
      <style>{`
        @keyframes principle-in { from { opacity: 0; transform: translateY(var(--dy)) scale(0.985); } to { opacity: 1; transform: none; } }
        @keyframes principle-out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(calc(var(--dy) * -1)) scale(0.985); } }
      `}</style>
      {/* Purpose (ValuesRow) ile aynı hiza: iç genişlik min(1120px, 100vw − 96px) */}
      <div data-company-intro className="mx-auto w-[min(1120px,100vw-2*var(--edge))]">
        <h2 id="principles-heading" className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong max-md:text-[32px]">
          Principles
        </h2>
        <p className="mt-8 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-text-strong">
          How we get there matters, too.
        </p>
        <p className="mt-5 max-w-[680px] text-[17px] leading-[1.45] text-text-secondary">
          Making more possible isn’t only about the result we’re aiming for. It’s about how we get there. What we
          prioritize, which evidence we trust, and what we’re willing to rethink are part of the technology we build.
          These principles guide our decisions.
        </p>

        {/* Panel */}
        <div data-company-desktop-principles ref={panelRef} className="relative mt-14 overflow-hidden rounded-[28px] bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#1d1d1f]">
          <button
            type="button"
            aria-label={open ? "Collapse principles" : "Expand principles"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="absolute top-6 right-6 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#e8e8ed] text-text transition-colors duration-200 hover:bg-[#dcdce1] [[data-theme=dark]_&]:bg-[#2c2c2e] [[data-theme=dark]_&]:hover:bg-[#3a3a3c]"
          >
            <span
              className="flex"
              style={{ transform: open ? "rotate(0deg)" : "rotate(45deg)", transition: `transform ${DUR}ms ${EASE}` }}
            >
              <X size={14} weight="bold" />
            </span>
          </button>

          {/* Kapalı durum: tek satır */}
          <div className="grid" style={{ gridTemplateRows: open ? "0fr" : "1fr", transition: `grid-template-rows ${DUR}ms ${EASE}` }}>
            <div className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex w-full items-center gap-3 px-10 py-7 text-left text-[17px] font-medium text-text-strong max-md:px-5 max-md:py-5"
              >
                <PlusCircle size={22} weight="regular" style={{ color: ACCENT }} aria-hidden="true" />
                Explore our five principles
              </button>
            </div>
          </div>

          {/* Açık durum */}
          <div className="grid" style={{ gridTemplateRows: open ? "1fr" : "0fr", transition: `grid-template-rows ${DUR}ms ${EASE}` }}>
            <div className="overflow-hidden">
              <div className="grid min-h-[680px] grid-cols-[minmax(0,52%)_1fr] items-center gap-12 px-14 py-16 max-md:min-h-0 max-md:grid-cols-1 max-md:gap-10 max-md:px-5 max-md:py-10">
                {/* Sol: oklar + liste */}
                <div className="flex items-center gap-5">
                  <div className="flex flex-col gap-2">
                    <button type="button" aria-label="Previous principle" disabled={active <= 0} onClick={() => go(active - 1)} className={step}>
                      <CaretUp size={13} weight="bold" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next principle"
                      disabled={active === principles.length - 1}
                      onClick={() => go(active + 1)}
                      className={step}
                    >
                      <CaretDown size={13} weight="bold" />
                    </button>
                  </div>
                  <div
                    ref={listRef}
                    role="tablist"
                    aria-orientation="vertical"
                    onKeyDown={onKey}
                    className="flex min-w-0 flex-1 flex-col items-start gap-3"
                  >
                    {principles.map((p, i) => (
                      <Item key={p.title} p={p} on={i === active} colWidth={colWidth} dur={dur} onSelect={() => go(i)} />
                    ))}
                  </div>
                </div>

                {/* Sağ: eski ve yeni içerik üst üste, çapraz solma */}
                <div className="relative flex flex-col items-center justify-center text-center max-md:order-first max-md:mt-6">
                  {prev !== null && <Face key={`out-${prev}`} i={prev} dir={dir} leaving dur={dur} />}
                  {active >= 0 && <Face key={`in-${active}`} i={active} dir={dir} leaving={false} dur={dur} />}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div data-company-mobile-principles>
          {principles.map((principle, index) => {
            const expanded = mobileActive === index;
            const [FirstIcon, SecondIcon] = principle.icons;
            return (
              <div key={principle.label} data-company-principle>
                <button
                  id={`company-principle-button-${index}`}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`company-principle-copy-${index}`}
                  onClick={() => setMobileActive(expanded ? null : index)}
                >
                  <span>{principle.title}</span>
                  <CaretDown size={20} weight="regular" aria-hidden="true" />
                </button>
                <div data-company-principle-reveal data-open={expanded} inert={!expanded} aria-hidden={!expanded}>
                  <div>
                    <div id={`company-principle-copy-${index}`} role="region" aria-labelledby={`company-principle-button-${index}`}>
                      <div data-company-principle-icons aria-hidden="true">
                        <FirstIcon size={48} weight="light" />
                        <SecondIcon size={44} weight="light" />
                      </div>
                      <p>{principle.text}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Alt satır: Purpose'taki "Read our purpose" ile aynı düzen ve ölçü */}
        <div className="mt-10">
          <Link
            href="/company/principles"
            className="group inline-flex items-center gap-1 text-[15px] font-medium tracking-[-0.01em] text-blue"
          >
            Read our principles
            <ArrowUpRight
              size={14}
              weight="bold"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              style={{ transitionTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)" }}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
