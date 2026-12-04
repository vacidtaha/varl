"use client";

import { useEffect, useRef, useState } from "react";
import { GlobeHemisphereEast, GlobeHemisphereWest, type Icon } from "@phosphor-icons/react";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)"; // header ile aynı yumuşatma
const FLIP_MS = 900; // yarım tur süresi
const HOLD_MS = 1500; // yüz görünürken bekleme

/* Her yüz: kıtaları gösteren iki yarımküre (Amerika / Avrupa-Afrika-Asya) sırayla + Apple gökkuşağı paletinden
   bir renk; Work'teki turkuazla başlar. Enlem-boylamlı küreler kullanılmaz. */
const faces: { icon: Icon; color: string }[] = [
  { icon: GlobeHemisphereWest, color: "#0ad1a0" }, // Work simgesi, Amerika
  { icon: GlobeHemisphereEast, color: "#009ddc" }, // Avrupa-Afrika-Asya
  { icon: GlobeHemisphereWest, color: "#fdb827" },
  { icon: GlobeHemisphereEast, color: "#e03a3e" },
  { icon: GlobeHemisphereWest, color: "#963d97" },
  { icon: GlobeHemisphereEast, color: "#f5821f" },
];

/**
 * Earth kartı çizimi: Work sayfasındaki dünya simgesi siyah zeminde madalyon gibi Y ekseninde döner.
 * Madalyonun iki yüzü var; her yarım turda arkadaki (görünmeyen) yüz bir sonraki dünya görünümü ve renkle
 * değiştirilir, böylece her dönüşte farklı renkte, farklı bir yarımküre çıkar. Kart ekrandayken sürer, çıkınca durur.
 */
export default function EarthArt() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [turn, setTurn] = useState(0); // kaç yarım tur döndü (0 → ön yüz, 1 → arka yüz, ...)

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // settled: tamamlanmış son yarım tur. Yüz içerikleri buna göre hesaplanır ki dönüş sırasında görünen yüz değişmesin;
  // gizli yüz ancak dönüş bittikten sonra bir sonraki içeriği alır.
  const [settled, setSettled] = useState(0);

  // Sekme görünür değilken durur: tarayıcı arka planda zamanlayıcıları kısar/biriktirir, geri gelince hepsini birden
  // boşaltıp simgeleri çılgın hızda çevirirdi. Bu yüzden setInterval yerine her adımda yeniden kurulan tek bir
  // setTimeout kullanılır ve sekme gizlenince zincir tamamen kesilir.
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const sync = () => setVisible(document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!inView || !visible) return;
    let id = 0;
    const step = () => {
      id = window.setTimeout(() => {
        setTurn((t) => t + 1);
        step();
      }, FLIP_MS + HOLD_MS);
    };
    step();
    return () => clearTimeout(id);
  }, [inView, visible]);

  useEffect(() => {
    if (turn === settled) return;
    const id = setTimeout(() => setSettled(turn), FLIP_MS);
    return () => clearTimeout(id);
  }, [turn, settled]);

  // Ön yüz çift turlarda, arka yüz tek turlarda görünür. Görünmeyen yüz bir sonraki içeriği alır.
  const frontIndex = settled % 2 === 0 ? settled : settled + 1;
  const backIndex = settled % 2 === 1 ? settled : settled + 1;
  const front = faces[frontIndex % faces.length];
  const back = faces[backIndex % faces.length];
  const Front = front.icon;
  const Back = back.icon;

  const faceCls = "absolute inset-0 flex items-center justify-center [backface-visibility:hidden]";

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0 flex items-end justify-center pb-[6%]">
      <div style={{ perspective: 1400 }}>
        <div
          className="relative h-[300px] w-[300px] motion-reduce:transition-none"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${turn * 180}deg)`,
            transition: `transform ${FLIP_MS}ms ${EASE}`,
          }}
        >
          <div className={faceCls} style={{ color: front.color }}>
            <Front weight="fill" size={300} />
          </div>
          <div className={faceCls} style={{ color: back.color, transform: "rotateY(180deg)" }}>
            <Back weight="fill" size={300} />
          </div>
        </div>
      </div>
    </div>
  );
}
