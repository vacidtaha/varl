import Link from "next/link";
import {
  ArrowUpRight,
  ChartLineUp,
  ClipboardText,
  FileText,
  Leaf,
  Scales,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { slug } from "@/components/header-data";

const EASE = "cubic-bezier(0.4, 0, 0.6, 1)";

// Resmi kayıt: raporlar ve belgeler — çizgi simge, mavi
const reports: { label: string; icon: Icon }[] = [
  { label: "Annual Report", icon: FileText },
  { label: "Financial Statements", icon: ChartLineUp },
  { label: "Governance", icon: Scales },
  { label: "Sustainability Report", icon: Leaf },
  { label: "Compliance & Ethics", icon: ShieldCheck },
  { label: "Supplier Responsibility", icon: ClipboardText },
];

/**
 * Company sayfasının alt bölümü (Apple Developer "Get the resources" düzeni): siyah zemin (her iki temada), başlık +
 * açıklama, tek geniş panelde çizgi simgeli belgeler. Hover yalnızca etiketin yanındaki oku oynatır.
 */
export default function CompanyReports() {
  return (
    <section data-company-section="reports" className="bg-black py-24 text-white max-md:py-16">
      {/* Company reports: footer genişliğinde tek panel */}
      <div
        className="mx-auto"
        style={{ width: "min(1120px, 100vw - 2 * var(--edge))" }}
      >
        <h2 className="text-[40px] font-semibold leading-none tracking-[-0.03em] max-md:text-[32px]">
          Company reports
        </h2>
        <p className="mt-4 max-w-[520px] text-[15px] leading-[1.45] text-white/70">
          The formal record. Annual and financial reports, governance documents,
          and the standards we hold ourselves to.
        </p>

        <ul className="mt-10 flex items-start justify-around rounded-[18px] bg-[#1d1d1f] px-6 py-10 max-md:grid max-md:grid-cols-2 max-md:gap-y-8 max-md:px-3 max-md:py-8">
          {reports.map(({ label, icon: Glyph }) => (
            <li key={label}>
              <Link
                href={`/company/${slug(label)}`}
                className="group flex w-[140px] flex-col items-center gap-3 text-center text-blue max-md:mx-auto"
              >
                <Glyph size={44} weight="regular" />
                <span className="flex items-center gap-0.5 text-[12px] leading-[1.3]">
                  {label}
                  <ArrowUpRight
                    size={11}
                    weight="bold"
                    className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ transitionTimingFunction: EASE }}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
