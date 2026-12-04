import Link from "next/link";

export type SubNavItem = { label: string; href: string };

/**
 * Bölüm alt menüsü (header altı bant). Tüm öğeler tam renkte; aktif öğenin arkasında bir ton koyu, yuvarlatılmış
 * zemin var, diğerleri üzerine gelince hafifçe koyulaşır.
 */
export default function SubNav({
  items,
  active,
}: {
  items: SubNavItem[];
  active: string;
}) {
  return (
    <nav
      aria-label="Sections"
      className="flex h-[84px] justify-center bg-[#f7f7f9] text-[14px] font-normal tracking-[-0.01em] [[data-theme=dark]_&]:bg-[#1d1d1f]"
    >
      <div className="flex h-full items-center gap-4">
        {items.map(({ label, href }) => {
          const isActive = href === active;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-[32px] items-center rounded-[8px] px-3 text-text-strong transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] ${
                isActive
                  ? "bg-[#e3e3e8] [[data-theme=dark]_&]:bg-[#333336]"
                  : "hover:bg-[#ececef] [[data-theme=dark]_&]:hover:bg-[#2a2a2c]"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
