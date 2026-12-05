import Link from "next/link";
import { INK } from "./careers-intro";

/* Zemin (Apple Careers manifesto bandı): ışık üstte ama düzgün değil — sol üstte ve sağ üstte iki ayrı sıcak bakır
   ışıma, orta üst daha sönük, sağ ortada silik bir dördüncü leke; aşağı doğru siyaha iner. Dağınık, doğal. */
const BG = [
  "radial-gradient(ellipse 38% 46% at 6% 0%, rgba(134,58,34,0.95) 0%, rgba(134,58,34,0) 62%)",
  "radial-gradient(ellipse 34% 40% at 96% 4%, rgba(124,52,30,0.9) 0%, rgba(124,52,30,0) 60%)",
  "radial-gradient(ellipse 30% 22% at 50% -6%, rgba(96,40,24,0.7) 0%, rgba(96,40,24,0) 70%)",
  "radial-gradient(ellipse 28% 30% at 82% 58%, rgba(70,30,18,0.55) 0%, rgba(70,30,18,0) 70%)",
  /* alt %35: taban rengi yumuşakça saf siyaha iner ki bir sonraki siyah bölüme kesiksiz bağlansın */
  "linear-gradient(180deg, #0d0806 0%, #0d0806 62%, #000 100%)",
].join(", ");

/**
 * Careers manifestosu: Newsroom hizasında geniş sütun, sola hizalı 40px bakır gradyanlı paragraf, altında ufak
 * beyaz pill. Üstte ferah boşluk, altta daha da ferah.
 */
export default function CareersManifesto() {
  return (
    <section data-company-section="manifesto" aria-label="Why VARL" className="text-white" style={{ background: BG }}>
      {/* Newsroom ile aynı hiza: iç genişlik min(976px, 100vw − 96px) */}
      <div className="mx-auto w-[min(976px,100vw-2*var(--edge))] pt-36 pb-44 max-md:pt-24 max-md:pb-28">
        <p
          className="max-w-[900px] text-[40px] font-semibold leading-[1.2] tracking-[-0.025em] max-md:text-[26px]"
          style={{ backgroundImage: INK, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
        >
          VARL was founded to take on the problems others had set aside. The kind that decide how well we live, how
          long we live, and what kind of planet we leave behind. We bring together people who see those problems
          differently, give them what they need to understand them completely, and build what’s missing when nothing
          else will do. Because when one of these problems gives way, it changes what’s possible for everyone.
        </p>
        <Link
          href="/careers/roles"
          className="mt-9 inline-block rounded-full bg-white px-6 py-3 text-[15px] font-medium text-[#111113] transition-colors duration-200 hover:bg-[#e8e8ea]"
        >
          Browse open roles
        </Link>
      </div>
    </section>
  );
}
