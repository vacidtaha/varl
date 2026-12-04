"use client";

import { useEffect, useRef, useState } from "react";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)"; // header ile aynı yumuşatma

/* Phosphor BatteryChargingVertical (fill) geometrisi, iki parçaya ayrılmış: gövde+kapak ve yıldırım.
   Yıldırım ayrı bir path olduğu için şeffaf delik değil, kendi renginde dolu çizilir. */
const BODY =
  "M176,32H80A24,24,0,0,0,56,56V224a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V56A24,24,0,0,0,176,32ZM88,8a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H96A8,8,0,0,1,88,8Z";
const BOLT =
  "M151.16,139.58l-16,32a8,8,0,0,1-14.32-7.16L131.06,144H112a8,8,0,0,1-7.16-11.58l16-32a8,8,0,1,1,14.32,7.16L124.94,128H144a8,8,0,0,1,7.16,11.58Z";

function Battery({ size, body, bolt, style, className }: { size: number; body: string; bolt: string; style?: React.CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" className={className} style={style}>
      <path d={BODY} fill={body} />
      <path d={BOLT} fill={bolt} />
    </svg>
  );
}

/**
 * Energy kartı çizimi: Work sayfasındaki pil simgesi dik ve tam renkte önde; iki yanında aynı tabanda, yarım simge
 * kaydırılmış piller — Apple gökkuşağı paleti (mor, çivit, mavi · yeşil · sarı, turuncu, kırmızı). Arkadakiler saydam
 * değil, zeminle karıştırılmış OPAK tonlar: öndeki arkadakini tamamen örter. Dışa doğru bir tık küçülür.
 * Yıldırım, pil renginin bir tık açık tonu (şeffaf değil).
 *
 * Animasyon: kart ekrana girince yandaki piller ana simgenin arkasından (ortadan) kendi yerlerine kayar,
 * içten dışa küçük gecikmeyle. Aşağı inip geri çıkınca tekrar oynamaz; yukarı çıkıp (kart ekranın altında kalıp)
 * geri inince yeniden oynar.
 */
export default function EnergyArt({ bg }: { bg: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setOn(true);
        // Ekrandan alt kenardan çıktı (kullanıcı yukarı kaydırdı) → sıfırla ki geri inince yeniden açılsın.
        // Üst kenardan çıktıysa (aşağı kaydırdı) açık kalsın; geri çıkınca tekrar oynamaz.
        else if (e.boundingClientRect.top > 0) setOn(false);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // x: yatay merkez (%), size: px, color: tam renk, mix: rengin zemine karışma oranı (%), step: gecikme sırası (içten dışa)
  const cells: { x: number; size: number; color: string; mix: number; step: number }[] = [
    { x: 26, size: 252, color: "#963d97", mix: 50, step: 3 }, // mor
    { x: 74, size: 252, color: "#e03a3e", mix: 50, step: 3 }, // kırmızı
    { x: 34, size: 268, color: "#5b3f99", mix: 65, step: 2 }, // çivit
    { x: 66, size: 268, color: "#f5821f", mix: 65, step: 2 }, // turuncu
    { x: 42, size: 284, color: "#009ddc", mix: 80, step: 1 }, // mavi
    { x: 58, size: 284, color: "#fdb827", mix: 80, step: 1 }, // sarı
    { x: 50, size: 300, color: "#22d35a", mix: 100, step: 0 }, // yeşil (Work simgesi)
  ];

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0">
      {cells.map((c, i) => {
        const body = `color-mix(in srgb, ${c.color} ${c.mix}%, ${bg})`;
        // Yıldırım: gövde renginin %30 beyazla açılmış hali
        const bolt = `color-mix(in srgb, ${body} 70%, white)`;
        return (
          <Battery
            key={i}
            size={c.size}
            body={body}
            bolt={bolt}
            className="absolute -bottom-[12%] -translate-x-1/2 motion-reduce:transition-none"
            style={{
              // Başlangıçta hepsi ortada (ana simgenin arkasında gizli), görünür olunca kendi x'ine kayar
              left: on ? `${c.x}%` : "50%",
              // Sıfırlama ekran dışında olur, animasyonsuz; açılma 800ms + içten dışa 110ms gecikme
              transition: on ? `left 800ms ${EASE} ${c.step * 110}ms` : "none",
            }}
          />
        );
      })}
    </div>
  );
}
