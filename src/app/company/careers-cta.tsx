import Link from "next/link";

/* Zemin (Apple Careers kapanış bandı): siyah üzerine sol ve sağ kenardan içeri sızan, çok yumuşak iki bakır ışıma.
   Orta tamamen karanlık; ışık yalnızca kenarlarda, hafif asimetrik (sol biraz yukarıda, sağ biraz aşağıda). */
const BG = [
  "radial-gradient(ellipse 30% 42% at -4% 44%, rgba(140,62,36,0.85) 0%, rgba(140,62,36,0) 70%)",
  "radial-gradient(ellipse 30% 46% at 104% 60%, rgba(128,56,32,0.8) 0%, rgba(128,56,32,0) 70%)",
  "radial-gradient(ellipse 18% 24% at 8% 78%, rgba(90,38,22,0.5) 0%, rgba(90,38,22,0) 70%)",
  "#000",
].join(", ");

/**
 * Careers kapanış çağrısı: ortalanmış küçük üst başlık, 56px büyük başlık ve beyaz pill. Üst ve alt, önceki/sonraki
 * siyah bölümlere kesiksiz bağlanır; ışımalar yalnızca kenarlarda.
 */
export default function CareersCta() {
  return (
    <section data-company-section="careers-cta" aria-label="Explore all opportunities" className="text-white" style={{ background: BG }}>
      <div className="mx-auto flex w-[min(976px,100vw-2*var(--edge))] flex-col items-center py-52 text-center max-md:py-32">
        <p className="text-[22px] font-medium text-white/90">Corporate Functions</p>
        <h2 className="mt-4 text-[56px] font-semibold leading-[1.08] tracking-[-0.028em] max-md:text-[38px]">Explore all opportunities.</h2>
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
