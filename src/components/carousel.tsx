"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

/**
 * Apple galerisi gibi: tek bir "ray" transform ile kayar, geçiş CSS transition'dır.
 * Sonsuz döngü: aktif indeks sınırsız bir sayı (i), etrafındaki 5 slayt konumlarına göre çizilir.
 * Etkileşim: trackpad'de yatay kaydırma bir jest = bir slayt; mouse/dokunmatik ile sürükleme.
 */
const GAP = 24;
const SLIDE_MAX = 1120;
const SIDE = 48;
const AUTO = 10000;
const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const SLIDE_W = `min(${SLIDE_MAX}px, 100vw - ${SIDE * 2}px)`;

const mod = (a: number, n: number) => ((a % n) + n) % n;

export default function Carousel({ slides }: { slides: ReactNode[] }) {
  const n = slides.length;
  const [i, setI] = useState(0); // sınırsız aktif indeks
  const [drag, setDrag] = useState(0); // sürükleme sırasındaki geçici kayma (px)
  const [animate, setAnimate] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const idle = useRef(0); // son etkileşim zamanı (otomatik geçiş için)

  const stepPx = () => {
    const el = rootRef.current;
    return (el ? Math.min(SLIDE_MAX, el.clientWidth - SIDE * 2) : SLIDE_MAX) + GAP;
  };
  const go = (d: number) => {
    idle.current = Date.now();
    setAnimate(true);
    setI((v) => v + d);
  };

  // Otomatik geçiş: 7 sn etkileşimsizlik; imleç üstündeyken ve sekme gizliyken bekler
  useEffect(() => {
    idle.current = Date.now();
    const t = setInterval(() => {
      const el = rootRef.current;
      if (!el || document.hidden || el.matches(":hover") || Date.now() - idle.current < AUTO) return;
      go(1);
    }, 250);
    return () => clearInterval(t);
  }, []);

  // Trackpad: serbest kaydırma. Ray parmağı izler, tam adım geçilince indeks devrolur,
  // jest bitince (150 ms sessizlik) en yakın slayta yumuşak oturur.
  const wheelOff = useRef(0);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // dikey sayfa kaydırmasına karışma
      e.preventDefault();
      idle.current = Date.now();
      const st = stepPx();
      let off = wheelOff.current - e.deltaX;
      // Tam adım geçildiyse indeksi devret, görüntü aynı kalır
      const carry = Math.trunc(off / st);
      if (carry) {
        off -= carry * st;
        setI((v) => v - carry);
      }
      wheelOff.current = off;
      setAnimate(false);
      setDrag(off);
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        const o = wheelOff.current;
        wheelOff.current = 0;
        setAnimate(true);
        setDrag(0);
        if (Math.abs(o) > st / 2) setI((v) => v - Math.sign(o));
      }, 150);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(quiet);
    };
  }, []);

  // Sürükleme (mouse + dokunmatik): bırakınca yön/mesafeye göre ±1 ya da geri otur
  const ptr = useRef<{ id: number; x: number; t: number; moved: boolean } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    ptr.current = { id: e.pointerId, x: e.clientX, t: Date.now(), moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = ptr.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    if (!p.moved) {
      if (Math.abs(dx) < 4) return;
      p.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setAnimate(false);
    }
    idle.current = Date.now();
    setDrag(dx);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = ptr.current;
    if (!p || p.id !== e.pointerId) return;
    ptr.current = null;
    if (!p.moved) return;
    const dx = e.clientX - p.x;
    const fast = Math.abs(dx) / (Date.now() - p.t) > 0.5; // px/ms
    setDrag(0);
    setAnimate(true);
    if (Math.abs(dx) > stepPx() / 4 || (fast && Math.abs(dx) > 20)) go(dx < 0 ? 1 : -1);
    else idle.current = Date.now();
  };

  const active = mod(i, n);
  return (
    <section aria-roledescription="carousel" className="mt-6">
      <div
        ref={rootRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative w-full overflow-hidden select-none"
        style={{ aspectRatio: "16 / 5.4", touchAction: "pan-y" }}
      >
        {/* Ray: aktif slaytın sol kenarı ortalanır, sonra i·adım kadar sola kayar */}
        <div
          className="absolute inset-y-0"
          style={{
            left: `calc((100% - ${SLIDE_W}) / 2)`,
            transform: `translateX(calc(${-i} * (${SLIDE_W} + ${GAP}px) + ${drag}px))`,
            transition: animate ? `transform 1000ms ${EASE}` : "none",
            willChange: "transform",
          }}
        >
          {[-2, -1, 0, 1, 2].map((d) => {
            const k = i + d; // mutlak konum
            const s = mod(k, n);
            return (
              <div
                key={k}
                aria-hidden={d !== 0}
                className="absolute inset-y-0 overflow-hidden rounded-[28px] bg-[#ececee] [[data-theme=dark]_&]:bg-[#161618]"
                style={{ width: SLIDE_W, left: `calc(${k} * (${SLIDE_W} + ${GAP}px))` }}
              >
                {slides[s]}
              </div>
            );
          })}
        </div>
      </div>

      {/* Noktalar: en kısa yönden */}
      <div className="mt-5 flex items-center justify-center gap-2.5">
        {slides.map((_, k) => (
          <button
            key={k}
            type="button"
            aria-label={`Slide ${k + 1}`}
            aria-current={k === active}
            onClick={() => {
              let d = k - active;
              if (d > n / 2) d -= n;
              if (d < -n / 2) d += n;
              if (d) go(d);
            }}
            className="flex h-6 w-6 cursor-pointer items-center justify-center"
          >
            <span
              className="block h-2 w-2 rounded-full transition-colors duration-300"
              style={{
                backgroundColor: k === active ? "var(--text)" : "color-mix(in srgb, var(--text) 22%, transparent)",
              }}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
