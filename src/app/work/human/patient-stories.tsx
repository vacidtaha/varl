"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import Image from "next/image";
import Reveal from "@/components/reveal";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const AUTO_MS = 27000; // her hikâye ekranda kalma süresi
const SLIDE_MS = 800;

type Story = { key: string; name: string; lead: string; text: string; image: string };

/* Dört kişi, dört hikâye. Fotoğraflar kişinin hikâyesine göre eşlendi: hastane odasında ailesiyle küçük çocuk →
   Mateo; gülümseyen çocuk → Sara; fizyoterapide genç kadın → Elena; oksijen desteğiyle yatakta → Yusuf. */
const stories: Story[] = [
  {
    key: "mateo",
    name: "Mateo",
    lead: "Mateo is three years old.",
    text: "He was born with a congenital heart defect. His parents were told he would need open-heart surgery, but the waiting list was long and the risks were real. What if there was a way to simulate his heart completely, understand exactly where and why the tissue wasn’t developing correctly, and find a path that guides his body to correct the defect on its own? No operating room. No scars. That is the kind of medicine we are building toward. Not because it sounds futuristic, but because children like Mateo deserve better than a waiting list.",
    image: "/photos/patients/mateo.jpg",
  },
  {
    key: "sara",
    name: "Sara",
    lead: "Sara is seven.",
    text: "Her leukemia came back after a year in remission. The next round of chemotherapy would be harder than the first, and her doctors couldn’t say whether it would work this time. What if her treatment could be tested on a model of her own biology first, so the drug reaching her body was the one already shown to work against her cells, at a dose her body could carry? Fewer rounds. Fewer side effects. More days that feel like childhood. That is what a personal model is for. Not to replace her doctors’ judgment, but to give them a better place to start.",
    image: "/photos/patients/sara.jpg",
  },
  {
    key: "elena",
    name: "Elena",
    lead: "Elena is 23, a midfielder for a Serie B club.",
    text: "She tore her ACL on a Sunday. Her surgeon said nine months minimum, possibly a year, and even then a high chance of tearing it again. What if instead of waiting for the knee to heal on its own, you could study how her body repairs itself and design a treatment that actively supports and accelerates that specific process? Not a generic recovery plan, but one built entirely around her biology. That is what regenerative engineering means to us. Not replacing the body’s healing, but understanding it deeply enough to make it faster, stronger, and more precise.",
    image: "/photos/patients/elena.jpg",
  },
  {
    key: "yusuf",
    name: "Yusuf",
    lead: "Yusuf is 30.",
    text: "His lung cancer was found late, after months of a cough everyone assumed was nothing. The first line of treatment worked for a while, then stopped. His oncologist has two more options and no way to know which one his tumor will answer to, except to try. What if you could test them first, on a model of his cancer and his body, and see not only which one shrinks the tumor but what it costs the rest of him? Fewer guesses. Fewer weeks lost to a drug that was never going to work. That is what a personal model is for when time is the thing there is least of.",
    image: "/photos/patients/yusuf.jpg",
  },
];

/**
 * Onların gözünden: Apple Environment "kapsamlı yaklaşım" kaydırıcısı düzeni. Kırmızı şeritli başlık; altında tek
 * büyük yuvarlatılmış kart — solda kalın girişli hikâye, sağda kişinin fotoğrafı. Altta hap biçimli nokta göstergesi
 * (aktif nokta uzar) ve oynat/durdur düğmesi. Kendiliğinden ilerler; noktaya basınca o hikâyeye gider.
 */
export default function PatientStories() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timer = useRef<number | null>(null);

  const go = useCallback((n: number) => setI(((n % stories.length) + stories.length) % stories.length), []);

  // Otomatik ilerleme: oynuyorsa AUTO_MS'de bir sonraki hikâye; sekme gizliyken durur
  useEffect(() => {
    if (!playing) return;
    const start = () => {
      stop();
      timer.current = window.setInterval(() => setI((v) => (v + 1) % stories.length), AUTO_MS);
    };
    const stop = () => {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = null;
    };
    const vis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [playing, i]);

  return (
    <section aria-labelledby="stories-heading" className="bg-white pt-24 pb-32 text-text-strong max-md:pt-14 max-md:pb-20 [[data-theme=dark]_&]:bg-black">
      {/* Başlık: kart sırasıyla aynı hiza; ilk satır kırmızı şeritli */}
      <Reveal threshold={0.5} className="mx-auto w-[min(1120px,100vw-2*var(--edge))]">
        <h2 id="stories-heading" className="text-[64px] font-semibold leading-[1.12] tracking-[-0.035em] max-md:text-[34px]">
          <span
            className="inline-block rounded-[18px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
            style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
          >
            See it through their eyes.
          </span>
        </h2>
        <p className="mt-5 max-w-[760px] text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-strong max-md:text-[20px]">
          They have people they love, plans, and hopes for tomorrow. Just like you.
        </p>
      </Reveal>

      {/* Kart: sabit yükseklik, içinde yatay kayan hikâyeler */}
      <Reveal threshold={0.25} className="mx-auto mt-14 w-[min(1120px,100vw-2*var(--edge))]">
        <div className="relative h-[640px] overflow-hidden rounded-[28px] bg-[#f5f5f7] max-md:h-[820px] [[data-theme=dark]_&]:bg-[#1d1d1f]" aria-live="polite">
          {/* Hikâyeler üst üste; yalnızca aktif olan görünür, geçiş yerinde çapraz solma (kayma yok) */}
          <div className="relative h-full">
            {stories.map((s, k) => (
              <article
                key={s.key}
                className="absolute inset-0 flex h-full w-full max-md:flex-col-reverse"
                aria-hidden={k !== i}
                style={{
                  opacity: k === i ? 1 : 0,
                  visibility: k === i ? "visible" : "hidden",
                  transition: `opacity ${SLIDE_MS}ms ${EASE}, visibility 0s linear ${k === i ? 0 : SLIDE_MS}ms`,
                }}
              >
                {/* Sol: hikâye */}
                <div className="flex w-1/2 flex-col justify-center px-14 max-md:w-full max-md:flex-1 max-md:px-6 max-md:py-6">
                  <p className="text-[19px] leading-[1.45] text-text-secondary max-md:text-[15px]">
                    <strong className="font-semibold text-text-strong">{s.lead}</strong> {s.text}
                  </p>
                </div>
                {/* Sağ: fotoğraf */}
                <div className="relative w-1/2 max-md:h-[300px] max-md:w-full max-md:shrink-0">
                  <Image src={s.image} alt={s.name} fill sizes="560px" className="object-cover" priority={k === 0} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Kontroller: hap içinde noktalar + oynat/durdur */}
      <div className="mt-10 flex items-center justify-center gap-3">
        <div className="flex h-12 items-center gap-3 rounded-full bg-[#f5f5f7] px-5 text-text-strong [[data-theme=dark]_&]:bg-[#1d1d1f]" role="tablist" aria-label="Stories">
          {stories.map((s, k) => (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-label={s.name}
              onClick={() => go(k)}
              className="flex h-6 items-center"
            >
              <span
                className="block h-[7px] rounded-full bg-current"
                style={{
                  width: k === i ? 40 : 7,
                  opacity: k === i ? 1 : 0.4,
                  transition: `width 480ms ${EASE}, opacity 320ms ${EASE}`,
                }}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          aria-label={playing ? "Pause" : "Play"}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f7] text-text-strong transition-colors duration-200 hover:bg-[#e8e8ed] [[data-theme=dark]_&]:bg-[#1d1d1f] [[data-theme=dark]_&]:hover:bg-[#2a2a2d]"
        >
          {playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
        </button>
      </div>
    </section>
  );
}
