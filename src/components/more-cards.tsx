import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export type MoreItem = { title: string; href: string; text: string; icon: Icon };

type Props = {
  items: MoreItem[];
  /** Simge ve bağlantı rengi; verilmezse site mavisi (Human sayfasında alanın kendi kırmızısı) */
  accent?: string;
  heading?: string;
  /** Dış boşluk: sayfanın bir önceki bölümüne göre üst/alt aralık */
  className?: string;
};

/**
 * "More" sırası (Work sayfasından): üç kart, her biri tamamen bağlantı; üstte çizgi simge, kalın başlık, açıklama,
 * altta "Explore …" oku. Kartın herhangi bir yerine gelince ok hareket eder.
 */
export default function MoreCards({ items, accent, heading = "More", className = "pt-20 pb-10" }: Props) {
  const tone = accent ? undefined : "text-blue";
  const style = accent ? { color: accent } : undefined;
  return (
    <section className={`mx-auto max-w-[1040px] px-8 ${className}`}>
      <h2 className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong max-md:text-[32px]">
        {heading}
      </h2>
      <div className="mt-10 grid grid-cols-3 gap-5 max-md:grid-cols-1">
        {items.map(({ title, href, text, icon: Glyph }) => (
          <Link
            key={title}
            href={href}
            className="group flex min-h-[340px] flex-col rounded-[20px] bg-[#f5f5f7] p-8 max-md:min-h-0 [[data-theme=dark]_&]:bg-[#1d1d1f]"
          >
            <Glyph size={40} weight="regular" aria-hidden="true" className={tone} style={style} />
            <h3 className="mt-7 text-[17px] font-semibold tracking-[-0.01em] text-text-strong">{title}</h3>
            <p className="mt-2 text-[15px] font-[350] leading-snug text-text-secondary">{text}</p>
            <span className={`mt-auto flex items-center gap-1 pt-6 text-[15px] font-medium ${tone ?? ""}`} style={style}>
              Explore {title}
              <ArrowUpRight
                size={14}
                weight="bold"
                className="transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
