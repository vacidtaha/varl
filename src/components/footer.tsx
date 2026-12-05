import type { ReactNode } from "react";
import Link from "next/link";
import {
  XLogo,
  LinkedinLogo,
  GithubLogo,
  YoutubeLogo,
  InstagramLogo,
  ThreadsLogo,
  DiscordLogo,
  RedditLogo,
  MediumLogo,
} from "@phosphor-icons/react/dist/ssr";
import { menu, menuItemHref } from "@/components/header-data";
import RegionPicker from "@/components/region-picker";
import ThemeSwitch from "@/components/theme-switch";
import FooterNavigation, { type FooterGroup } from "@/components/footer-accordion";
import styles from "./footer.module.css";
import { Wordmark } from "./wordmark";

const socials = [
  { href: "https://x.com/varl", label: "X", Icon: XLogo },
  { href: "https://linkedin.com/company/varl", label: "LinkedIn", Icon: LinkedinLogo },
  { href: "https://github.com/varl", label: "GitHub", Icon: GithubLogo },
  { href: "https://youtube.com/@varl", label: "YouTube", Icon: YoutubeLogo },
  { href: "https://instagram.com/varl", label: "Instagram", Icon: InstagramLogo },
  { href: "https://threads.net/@varl", label: "Threads", Icon: ThreadsLogo },
  { href: "https://discord.gg/varl", label: "Discord", Icon: DiscordLogo },
  { href: "https://reddit.com/r/varl", label: "Reddit", Icon: RedditLogo },
  { href: "https://medium.com/@varl", label: "Medium", Icon: MediumLogo },
];

type Group = { title: string; base: string; items: string[] };

const by = (label: string) => menu.find((m) => m.label === label)!;
const main = (label: string): Group => {
  const m = by(label);
  return { title: m.label, base: m.href, items: m.items };
};
const section = (label: string, title: string): Group => {
  const s = by(label).sections!.find((x) => x.title === title)!;
  return { title: s.title, base: s.base, items: s.items };
};

// Sadece footer'da olan gruplar
const responsibility: Group = {
  title: "Responsibility",
  base: "/responsibility",
  items: ["Biosafety & Biosecurity", "Environment", "Supplier Responsibility", "Human Rights", "Transparency Report"],
};
const government: Group = {
  title: "Government",
  base: "/government",
  items: ["Public Sector", "Export Controls", "Regulatory Affairs", "Security Research"],
};
const corporate: Group = {
  title: "Corporate",
  base: "/company",
  items: ["Leadership", "Investors", "Events"],
};

const links = (...groups: Group[]) =>
  groups.flatMap((group) =>
    group.items.map((label) => ({ label, href: menuItemHref(group.base, label) })),
  );

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="text-blue underline underline-offset-2">
    {children}
  </Link>
);

// Küçük gri açıklama paragrafları (Apple footer "fine print" dili)
const notes: ReactNode[] = [
  // 1 · Acil durum
  <>
    VARL operates programs in critical infrastructure and biological research. If you believe you are witnessing a
    biosafety event, an infrastructure failure, a security breach, or any situation that poses an immediate risk to
    people or systems, contact <A href="/emergency">Emergency Response</A>. The line is staffed 24 hours a day, every
    day, and reports are acknowledged within minutes. Where required, VARL coordinates directly with public health
    authorities, regulators, and law enforcement. For non-urgent matters, use <A href="/company/contact">Contact</A>.
  </>,
  // 2 · Güvenlik araştırması
  <>
    Security researchers can report vulnerabilities in VARL systems, models, and infrastructure through{" "}
    <A href="/government/security-research">Security Research</A>. We follow coordinated disclosure, do not pursue
    legal action against good-faith research conducted within scope, and publish acknowledgments with the
    researcher’s consent. Encrypted reporting is available.
  </>,
  // 3 · Olay şeffaflığı
  <>
    Significant incidents affecting safety, security, or the integrity of published results are disclosed publicly
    in the <A href="/responsibility/transparency-report">Transparency Report</A>, including what happened, who was
    affected, and what changed as a result.
  </>,
  // 4 · Biyogüvenlik
  <>
    All biological work is conducted at the appropriate containment level under institutional biosafety oversight and
    in accordance with WHO guidance and applicable national law. VARL does not pursue research whose primary
    foreseeable use is to cause harm, and reviews dual-use concerns before work begins. See{" "}
    <A href="/responsibility/biosafety-and-biosecurity">Biosafety &amp; Biosecurity</A>.
  </>,
  // 5 · Klinik ve araştırma katılımı
  <>
    Participation in VARL clinical studies and research programs is voluntary and requires informed consent.
    Studies are reviewed by an independent ethics committee before enrollment begins. Participants may withdraw at
    any time. Health and biological data are protected under the <A href="/privacy/participants">Participant
    Privacy</A> policy.
  </>,
  // 6 + 7 · Bilimsel iddialar ve tıbbi tavsiye
  <>
    Results described on this site are drawn from peer-reviewed publications or clearly identified as preliminary.
    Preliminary findings may change. Nothing on this site is medical advice and should not be used to diagnose,
    treat, or make decisions about a health condition. Consult a qualified clinician.
  </>,
  // 8 · Regülasyon durumu
  <>
    The regulatory status of VARL technologies varies by country and region. Some are approved for specific uses in
    specific jurisdictions; others remain investigational and are not available for clinical or commercial use.
    Availability and claims on this site are subject to local law. See <A href="/government/regulatory-affairs">
    Regulatory Affairs</A>.
  </>,
  // 9 · İhracat kontrolleri
  <>
    Certain VARL technologies, data, and technical information are subject to export control and sanctions laws.
    Access may be restricted by destination, end user, or end use. See{" "}
    <A href="/government/export-controls">Export Controls</A>.
  </>,
  // 10 · Devletle ilişkiler
  <>
    VARL works with governments and public institutions under published principles. Engagements, advisory roles,
    and policy positions are disclosed in <A href="/government/public-sector">Public Sector</A>.
  </>,
  // 11 · Veri kullanımı
  <>
    Research data is de-identified before analysis wherever possible and is never sold. Data is shared with
    collaborators only under written agreements that carry the same protections. See{" "}
    <A href="/privacy">Privacy Policy</A>.
  </>,
  // 11b · Çerezler — banner yok, gerekçesi
  <>
    This site uses only the cookies required for it to function, such as remembering your region and appearance
    settings. We do not use third-party advertising or tracking cookies, and we do not sell or share browsing data.
    Site analytics are collected on our own infrastructure in aggregate, without identifying individuals. Because no
    consent-based cookies are set, you will not see a cookie banner. See <A href="/cookies">Use of Cookies</A>.
  </>,
  // 12 · Yapay zekâ
  <>
    VARL models are tools that support human judgment. They are not used to make autonomous decisions in clinical
    care or critical infrastructure operations, and their known limitations are documented in{" "}
    <A href="/research#methods">Safety &amp; Validation</A>.
  </>,
  // 13 · Geleceğe yönelik ifadeler
  <>
    This site contains forward-looking statements about research directions, timelines, and expected outcomes. They
    reflect current plans and assumptions, involve risks and uncertainties, and are not guarantees. Actual results
    may differ.
  </>,
  // 14 · Bölgesel farklar
  <>
    Programs, technologies, and research access differ by country and region, reflecting local regulation, clinical
    and biosafety requirements, and infrastructure partnerships.
  </>,
  // 15 · Markalar
  <>
    VARL and the VARL mark are trademarks of VARL Inc., registered in the U.S. and other countries and regions.
    Other names may be trademarks of their respective owners. See <A href="/legal/trademarks">Trademarks</A>.
  </>,
  // 16 · Çevre
  <>
    VARL facilities run on renewable energy where available, and we report energy use, emissions, and water
    consumption annually in <A href="/responsibility/environment">Environment</A>.
  </>,
];

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/privacy/participants", label: "Participant Privacy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/legal", label: "Legal" },
  { href: "/legal/trademarks", label: "Trademarks" },
  { href: "/cookies", label: "Cookies" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/sitemap", label: "Site Map" },
];

const groups: FooterGroup[] = [
  { title: "Work", links: links(main("Work")) },
  {
    title: "Research",
    links: links(main("Research"), section("Research", "Research Resources"), section("Research", "More from Research")),
  },
  {
    title: "Company",
    links: links(main("Company"), section("Company", "More from VARL"), corporate),
  },
  { title: "Responsibility", links: links(responsibility) },
  { title: "Government", links: links(government) },
  { title: "Terms and policies", links: legal },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-[color-mix(in_srgb,var(--text)_3%,var(--surface-2))] text-[13px] [[data-theme=dark]_&]:bg-[#1d1d1f]">
      <div className="mx-auto max-w-[1040px] px-4 md:px-8">
        {/* Bilgi notlarının içeriği ve tema davranışı korunur. */}
        <div className="flex flex-col gap-3 pt-8 pb-6 text-[12px] leading-relaxed text-text-tertiary md:pt-12 md:pb-8">
          {notes.map((n, i) => (
            <p key={i}>{n}</p>
          ))}
        </div>
      </div>

      <div className={styles.navigation}>
        <div className={styles.inner}>
          <div className={styles.layout}>
            <Link href="/" aria-label="VARL home" className={styles.wordmark}><Wordmark className="block" /></Link>
            <nav aria-label="Footer" className={styles.nav}>
              <FooterNavigation groups={groups} />
            </nav>
          </div>
          <div className={styles.bottom}>
            <div className={styles.meta}>
              <p>Copyright © {new Date().getFullYear()} VARL Inc. All rights reserved.</p>
              <ul className={styles.socials} aria-label="Social media">
                {socials.map(({ href, label, Icon }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                      <Icon size={16} weight="regular" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.preferences}>
              <RegionPicker current="United States" />
              <ThemeSwitch />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
