import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  Article,
  ArrowUpRight,
  BookBookmark,
  BookOpen,
  Books,
  Certificate,
  Check,
  Handshake,
  Heartbeat,
  Info,
  ListMagnifyingGlass,
  MagnifyingGlass,
  Seal,
  UsersThree,
  FileText,
  Flask,
  Highlighter,
  Newspaper,
  NotePencil,
  Quotes,
  Scroll,
} from "@phosphor-icons/react/dist/ssr";

import { slug } from "@/components/header-data";

export const metadata: Metadata = { title: "Research — VARL" };

// Geniş kart: Research Programs, VARL'ın kendi görseliyle
const programs = {
  title: "Research Programs",
  href: "/research#programs",
  text: "Long-term programs across biology and matter, built around questions we cannot yet answer. We bring disciplines together to understand complex systems and explore what could become possible.",
};

// Dört kart: her birinin üst paneli farklı bir kompozisyon (Apple topluluk kartlarındaki çeşitlilik)
const cards: { id?: string; title: string; href: string; text: string; panel: ReactNode }[] =
  [
    {
      title: "Publications",
      href: "/research/publications",
      text: "Papers, preprints, and technical reports from across our programs, each published with the data and methods behind it, so the work can be checked as well as read.",
      panel: (
        <IconTile
          icons={[
            Article,
            Books,
            Quotes,
            FileText,
            Newspaper,
            BookBookmark,
            Certificate,
            BookOpen,
            Highlighter,
            Scroll,
            NotePencil,
            Article,
            Books,
            Quotes,
            FileText,
          ]}
          bg="#bfe0ff"
          fg="#0a6cff"
        />
      ),
    },
    {
      id: "methods",
      title: "Methods",
      href: "/research#methods",
      text: "From engineered instruments to automated experiments, our methods aim for reliable measurements. Safety, validation, and reproducibility guide how we test predictions and understand where results hold.",
      panel: (
        <TrioTile
          icon={Flask}
          gradient="linear-gradient(135deg, #5b5b60 0%, #2c2c2e 55%, #1c1c1e 100%)"
        />
      ),
    },
    {
      id: "models-and-data",
      title: "Models & Data",
      href: "/research#models-and-data",
      text: "Models and AI help us connect measurements, understand complex systems, and explore what might happen. We aim to test predictions against independent data and refine them through experiments.",
      panel: <ModelTile />,
    },
    {
      id: "open-research",
      title: "Open Research",
      href: "/research#open-research",
      text: "We aim to share data, methods, results, open-source code, tools, and documentation so others can examine the work, reproduce it, and build on what they learn.",
      panel: <NetworkTile />,
    },
  ];

/* ───── Kaynak simgeleri: veri silindiri, terminal penceresi, pano ve kitaplar. Hepsi 100×100 kutuda ───── */

const ART = "h-[104px] w-[104px]";

// Collaborations: kesişen iki daire (ortak alan), ortada el sıkışma
function CollabArt() {
  return (
    <span className={`relative flex items-center justify-center ${ART}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        <defs>
          <linearGradient id="c1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5aa0ff" />
            <stop offset="1" stopColor="#0a6cff" />
          </linearGradient>
          <linearGradient id="c2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3fd4e8" />
            <stop offset="1" stopColor="#0aa5b8" />
          </linearGradient>
        </defs>
        <circle cx="36" cy="50" r="33" fill="url(#c1)" />
        <circle cx="64" cy="50" r="33" fill="url(#c2)" fillOpacity="0.92" />
      </svg>
      <Handshake weight="fill" size={44} className="relative text-white" />
    </span>
  );
}

// Clinical Studies: Apple Health gibi — beyaz uygulama simgesi, içinde pembe nabız
function ClinicalArt() {
  return (
    <span
      className={`flex items-center justify-center rounded-[24px] bg-white text-[#ff2f6a] ${ART}`}
    >
      <Heartbeat weight="fill" size={60} />
    </span>
  );
}

// Research Standards: yeşil mühür, üstünde beyaz onay
function StandardsArt() {
  return (
    <span
      className={`relative flex items-center justify-center text-[#22c55e] ${ART}`}
    >
      <Seal weight="fill" size={104} className="absolute inset-0" />
      <Check weight="bold" size={44} className="relative text-white" />
    </span>
  );
}

// Research News: köşesi kıvrık belge (Apple Sample Code simgesi gibi), turuncu; içinde gazete
function NewsArt() {
  return (
    <span className={`relative flex items-center justify-center ${ART}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        <defs>
          <linearGradient id="n1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff9a4d" />
            <stop offset="1" stopColor="#ff6a0a" />
          </linearGradient>
        </defs>
        <path
          d="M22 4h38l22 22v64a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z"
          fill="url(#n1)"
        />
        <path d="M60 4v16a6 6 0 0 0 6 6h16Z" fill="#fff" fillOpacity="0.45" />
      </svg>
      <Newspaper weight="fill" size={40} className="relative mt-4 text-white" />
    </span>
  );
}

// Research Careers: kimlik kartı — çivit kart, üstte klips, fotoğraf dairesi ve iki satır
function CareersArt() {
  return (
    <svg viewBox="0 0 100 100" className={ART}>
      <defs>
        <linearGradient id="k1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d7bff" />
          <stop offset="1" stopColor="#5856d6" />
        </linearGradient>
      </defs>
      <rect x="24" y="12" width="52" height="82" rx="10" fill="url(#k1)" />
      <rect x="41" y="4" width="18" height="14" rx="4" fill="#3634a3" />
      <circle cx="50" cy="42" r="12" fill="#fff" />
      <rect
        x="34"
        y="62"
        width="32"
        height="6"
        rx="3"
        fill="#fff"
        fillOpacity="0.95"
      />
      <rect
        x="39"
        y="74"
        width="22"
        height="6"
        rx="3"
        fill="#fff"
        fillOpacity="0.6"
      />
    </svg>
  );
}

// Data: veri silindiri — camgöbeği, üst kapak açık, gövdede iki bant
function DataArt() {
  return (
    <svg viewBox="0 0 100 100" className={ART}>
      <defs>
        <linearGradient id="d1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0aa5b8" />
          <stop offset="0.5" stopColor="#2fc4d6" />
          <stop offset="1" stopColor="#0aa5b8" />
        </linearGradient>
      </defs>
      <path d="M18 26v48a32 12 0 0 0 64 0V26Z" fill="url(#d1)" />
      <ellipse cx="50" cy="26" rx="32" ry="12" fill="#7fe3ee" />
      <path
        d="M18 42a32 12 0 0 0 64 0"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="3"
      />
      <path
        d="M18 58a32 12 0 0 0 64 0"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="3"
      />
    </svg>
  );
}

// Code: macOS Terminal penceresi — koyu pencere, başlık çubuğu, üç nokta, beyaz istem
function CodeArt() {
  return (
    <svg viewBox="0 0 100 100" className={ART}>
      <defs>
        <linearGradient id="t1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#48484a" />
          <stop offset="1" stopColor="#1d1d1f" />
        </linearGradient>
      </defs>
      <rect x="10" y="14" width="80" height="72" rx="14" fill="url(#t1)" />
      <path
        d="M10 28a14 14 0 0 1 14-14h52a14 14 0 0 1 14 14v2H10Z"
        fill="#fff"
        fillOpacity="0.12"
      />
      <circle cx="22" cy="22" r="3" fill="#ff5f57" />
      <circle cx="32" cy="22" r="3" fill="#febc2e" />
      <circle cx="42" cy="22" r="3" fill="#28c840" />
      <path
        d="M26 46l12 10-12 10"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M44 66h16" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

// Protocols: pano — amber tahta, üstte klips, beyaz kâğıt, satırlar
function ProtocolsArt() {
  return (
    <svg viewBox="0 0 100 100" className={ART}>
      <defs>
        <linearGradient id="p1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc233" />
          <stop offset="1" stopColor="#f5a300" />
        </linearGradient>
      </defs>
      <rect x="18" y="14" width="64" height="80" rx="9" fill="url(#p1)" />
      <rect x="27" y="30" width="46" height="56" rx="5" fill="#fff" />
      <rect x="36" y="8" width="28" height="16" rx="5" fill="#b67800" />
      <rect
        x="34"
        y="44"
        width="32"
        height="4"
        rx="2"
        fill="#f5a300"
        fillOpacity="0.55"
      />
      <rect
        x="34"
        y="55"
        width="24"
        height="4"
        rx="2"
        fill="#f5a300"
        fillOpacity="0.55"
      />
      <rect
        x="34"
        y="66"
        width="28"
        height="4"
        rx="2"
        fill="#f5a300"
        fillOpacity="0.55"
      />
    </svg>
  );
}

// Research Library: rafta üç kitap — farklı yükseklik ve tonlar, sırtlarında etiket
function LibraryArt() {
  return (
    <svg viewBox="0 0 100 100" className={ART}>
      <rect x="14" y="28" width="20" height="66" rx="3" fill="#a2845e" />
      <rect x="38" y="16" width="20" height="78" rx="3" fill="#6b4f35" />
      <rect x="62" y="34" width="24" height="60" rx="3" fill="#d9b98f" />
      <rect
        x="18"
        y="38"
        width="12"
        height="5"
        rx="2"
        fill="#fff"
        fillOpacity="0.55"
      />
      <rect
        x="42"
        y="26"
        width="12"
        height="5"
        rx="2"
        fill="#fff"
        fillOpacity="0.55"
      />
      <rect
        x="68"
        y="44"
        width="12"
        height="5"
        rx="2"
        fill="#fff"
        fillOpacity="0.7"
      />
    </svg>
  );
}

// Header'daki "More from Research": Apple Downloads "Design essentials" düzeni — dikey kart, üstte gri panelde
// simge, altta başlık, açıklama ve küçük simgeli mavi bağlantılar
type CardLink = { label: string; icon: Icon };
const moreFrom: {
  title: string;
  art: ReactNode;
  text: string;
  links: CardLink[];
}[] = [
  {
    title: "Collaborations",
    art: <CollabArt />,
    text: "Partner with our programs, share facilities, and take on questions no single lab can answer alone.",
    links: [
      { label: "View current partners", icon: UsersThree },
      { label: "Learn more", icon: Info },
    ],
  },
  {
    title: "Clinical Studies",
    art: <ClinicalArt />,
    text: "Studies in progress and completed, with protocol, eligibility, and status published for every one.",
    links: [
      { label: "Browse studies", icon: ListMagnifyingGlass },
      { label: "Learn more", icon: Info },
    ],
  },
  {
    title: "Research Standards",
    art: <StandardsArt />,
    text: "How we validate, review, and reproduce results before we call them findings.",
    links: [
      { label: "Read the standards", icon: FileText },
      { label: "Learn more", icon: Info },
    ],
  },
  {
    title: "Research News",
    art: <NewsArt />,
    text: "Updates from across our programs: new results, new tools, and what changed because of them.",
    links: [
      { label: "Read the latest", icon: Article },
      { label: "Learn more", icon: Info },
    ],
  },
  {
    title: "Research Careers",
    art: <CareersArt />,
    text: "Join the people asking these questions. Roles across biology, engineering, data, and clinical research.",
    links: [
      { label: "View open roles", icon: MagnifyingGlass },
      { label: "Learn more", icon: Info },
    ],
  },
];

// Research Resources: gri kutu, ortada simge, altta mavi etiket
const resources: { id: string; title: string; art: ReactNode }[] = [
  { id: "data", title: "Data", art: <DataArt /> },
  { id: "code-and-tools", title: "Code & Tools", art: <CodeArt /> },
  { id: "protocols", title: "Protocols", art: <ProtocolsArt /> },
  { id: "research-library", title: "Research Library", art: <LibraryArt /> },
];

/* ───── Panel kompozisyonları ───── */

// 1) Serpiştirilmiş simge ızgarası (Apple forum kutusu): 3 sıra × 5; ortadaki büyük, kenarlara doğru küçülür ve solar
const TILE_SIZES = [30, 40, 34, 40, 30, 38, 34, 60, 34, 38, 30, 40, 34, 40, 30];
const TILE_ALPHA = [
  0.45, 0.7, 0.55, 0.7, 0.45, 0.65, 0.55, 1, 0.55, 0.65, 0.45, 0.7, 0.55, 0.7,
  0.45,
];
function IconTile({
  icons,
  bg,
  fg,
}: {
  icons: Icon[];
  bg: string;
  fg: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="grid h-[280px] grid-cols-5 grid-rows-3 place-items-center px-9 py-7"
      style={{ background: bg, color: fg }}
    >
      {icons.map((Glyph, i) => (
        <Glyph
          key={i}
          weight="fill"
          size={TILE_SIZES[i]}
          style={{ opacity: TILE_ALPHA[i] }}
        />
      ))}
    </div>
  );
}

// 2) Üçlü (Apple "Community events"): aynı simge üç kez, sağa doğru geri çekilip solar; koyu gradyan zemin
function TrioTile({ icon: Glyph, gradient }: { icon: Icon; gradient: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[280px] items-center justify-center text-white"
      style={{ background: gradient }}
    >
      <div className="relative h-[120px] w-[220px]">
        {[2, 1, 0].map((i) => (
          <Glyph
            key={i}
            weight="fill"
            size={120}
            className="absolute top-0"
            style={{
              left: i * 50,
              opacity: [1, 0.55, 0.3][i],
              color: ["#ffffff", "#dcdce0", "#b8b8bd"][i],
            }}
          />
        ))}
      </div>
    </div>
  );
}

// 3) Model & veri: SF Symbols "square.stack.3d.up.fill" mantığı — üst üste üç katman, alttakiler geriye çekilip
//    solar. Tek, düz, büyük bir glif; mor gradyan zemin
function ModelTile() {
  // Eşkenar dörtgen (izometrik kare): merkez (260, cy), yarı genişlik 110, yarı yükseklik 56
  const layer = (cy: number) =>
    `M260 ${cy - 56} L370 ${cy} L260 ${cy + 56} L150 ${cy} Z`;
  return (
    <div
      aria-hidden="true"
      className="flex h-[280px] items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, #a53cff 0%, #5a2fd6 55%, #2d1fa6 100%)",
      }}
    >
      <svg viewBox="0 0 520 280" className="h-full w-full" fill="#fff">
        <path d={layer(186)} fillOpacity="0.3" />
        <path d={layer(140)} fillOpacity="0.6" />
        <path d={layer(94)} />
      </svg>
    </div>
  );
}

// 4) Açık araştırma: aynı glif üç kez, yelpaze gibi açılır (paylaşılan sayfalar); yeşil→camgöbeği gradyan
function NetworkTile() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[280px] items-center justify-center text-white"
      style={{
        background:
          "linear-gradient(135deg, #1fd06a 0%, #10a883 55%, #0a7f9e 100%)",
      }}
    >
      <div className="relative h-[130px] w-[130px] translate-x-6">
        {[
          { rot: -22, dx: -44, o: 0.3 },
          { rot: -11, dx: -22, o: 0.6 },
          { rot: 0, dx: 0, o: 1 },
        ].map(({ rot, dx, o }) => (
          <FileText
            key={rot}
            weight="fill"
            size={130}
            className="absolute inset-0 origin-bottom"
            style={{
              transform: `translateX(${dx}px) rotate(${rot}deg)`,
              opacity: o,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Research() {
  return (
    <main className="bg-white pb-6 [[data-theme=dark]_&]:bg-transparent">
      {/* Hero: tam genişlik, köşesiz; fotoğraf arkada (pipet ve tüpler), hafif karartma, yazı ortada */}
      <section className="relative h-[520px] w-full overflow-hidden bg-[#1d1d1f] text-white">
        <Image
          src="/photos/research-2.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Üstten aşağıya doğru sönen hafif karartma: yazı üstte okunsun, fotoğraf altta açık kalsın */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
        />
        <div className="absolute inset-0 flex flex-col items-center px-6 pt-14 text-center [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_4px_24px_rgba(0,0,0,0.2)]">
          <h1 className="text-[48px] font-semibold leading-[1.05] tracking-[-0.03em]">
            Questions worth answering.
          </h1>
          <p className="mt-5 max-w-[880px] text-[19px] leading-snug text-white/90">
            We choose questions that matter and follow the evidence. When the
            tools we need don’t exist, we work to build new ways to understand,
            test, and explore what’s possible.
          </p>
        </div>
      </section>

      {/* Ana maddeler: Apple Developer topluluk kartları düzeni — üstte görsel/simge paneli, altta başlık, açıklama, bağlantı */}
      <section className="mx-auto max-w-[1040px] px-8 pt-24 pb-16">
        {/* Geniş kart: fotoğraf solda, metin sağda */}
        <Link
          id="programs"
          href={programs.href}
          className="group grid scroll-mt-[80px] grid-cols-2 overflow-hidden rounded-[20px] bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#1d1d1f]"
        >
          <div className="relative h-[340px] bg-[#1d1d1f]">
            <Image
              src="/photos/varl-logo.png"
              alt=""
              fill
              sizes="520px"
              className="object-cover object-center"
            />
          </div>
          <div className="flex flex-col justify-center p-9">
            <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-text-strong">
              {programs.title}
            </h3>
            <p className="mt-2 text-[15px] leading-snug text-text-secondary">
              {programs.text}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-[15px] font-medium text-blue">
              Explore {programs.title}
              <ArrowUpRight
                size={14}
                weight="bold"
                className="transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </div>
        </Link>

        {/* Dört kart: üstte simge paneli */}
        <div className="mt-8 grid grid-cols-2 gap-8">
          {cards.map((c) => (
            <Link
              key={c.title}
              id={c.id}
              href={c.href}
              className="group scroll-mt-[80px] overflow-hidden rounded-[20px] bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#1d1d1f]"
            >
              {c.panel}
              {/* Metin alanı panelle aynı yükseklikte; bağlantı altta */}
              <div className="flex h-[280px] flex-col p-8">
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-text-strong">
                  {c.title}
                </h3>
                <p className="mt-3 text-[15px] leading-snug text-text-secondary">
                  {c.text}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 text-[15px] font-medium text-blue">
                  Explore {c.title}
                  <ArrowUpRight
                    size={14}
                    weight="bold"
                    className="transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.6,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {/* More from Research: dikey kartlar, 3 sütun */}
      <section id="more-from-research" className="mt-8 scroll-mt-[80px] bg-[#f5f5f7] py-24 [[data-theme=dark]_&]:bg-[#161618]">
        <div className="mx-auto max-w-[1040px] px-8">
          <h2 className="text-[32px] md:text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong">
            More from Research
          </h2>
          {/* Esnek sarma: 3 sütun genişliğinde kartlar, eksik son sıra ortalanır */}
          <div className="mt-10 flex flex-wrap justify-center gap-5">
            {moreFrom.map(({ title, art, text, links }) => {
              const id = slug(title);
              const href = `/research#${id}`;
              return (
                <div
                  key={title}
                  id={id}
                  className="flex w-full max-w-[312px] scroll-mt-[80px] flex-col overflow-hidden rounded-[20px] bg-white [[data-theme=dark]_&]:bg-[#1d1d1f]"
                >
                  <div className="flex h-[180px] items-center justify-center bg-[#ececee] [[data-theme=dark]_&]:bg-[#2c2c2e]">
                    {art}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-text-strong">
                      {title}
                    </h3>
                    <p className="mt-2 mb-8 text-[15px] leading-snug text-text-secondary">
                      {text}
                    </p>
                    <ul className="mt-auto flex flex-col gap-2 pt-5">
                      {links.map(({ label, icon: LinkGlyph }) => (
                        <li key={label}>
                          <Link
                            href={href}
                            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-blue hover:underline"
                          >
                            <LinkGlyph
                              size={16}
                              weight="regular"
                              aria-hidden="true"
                            />
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Research Resources: küçük kutular, 4 sütun */}
      <section id="resources" className="mx-auto max-w-[1040px] scroll-mt-[80px] px-8 pt-16 pb-6">
        <h2 className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-text-strong">
          Research Resources
        </h2>
        <div className="mt-10 grid grid-cols-4 gap-5">
          {resources.map(({ id, title, art }) => (
            <Link
              key={title}
              id={id}
              href={`/research#${id}`}
              className="group flex scroll-mt-[80px] flex-col items-center"
            >
              <div className="flex h-[200px] w-full items-center justify-center rounded-[20px] bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#1d1d1f]">
                {art}
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[15px] font-medium text-blue">
                {title}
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
    </main>
  );
}
