export type Section = {
  title: string;
  /** Link tabanı; boş string kök ("/newsroom" gibi) anlamına gelir */
  base: string;
  items: string[];
};

export type MenuEntry = {
  href: string;
  label: string;
  items: string[];
  /** Sağdaki küçük bölümler (sabit) */
  sections?: Section[];
  /** Sağdaki bölüm, soldaki hangi öğenin üzerindeysen ona göre değişir (Work) */
  perItem?: Record<string, string[]>;
};

export const menu: MenuEntry[] = [
  {
    href: "/work",
    label: "Work",
    items: ["Human", "AI", "Energy", "Water", "Food", "Earth", "Space"],
    perItem: {
      Human: [
        "Cancer",
        "Neurology & Neuroregeneration",
        "Cardiovascular",
        "Regenerative Medicine",
        "Precision Medicine",
        "Organ & Tissue Restoration",
        "Rare & Complex Disease",
      ],
      AI: ["AI for Everyone", "The Model", "Developer Tools"],
      Energy: [
        "Energy Generation",
        "Energy Storage",
        "Grid & Transmission",
        "Energy Materials",
        "Industrial Energy",
      ],
      Water: ["Purification", "Desalination", "Water Reuse", "Resource Recovery", "Water Infrastructure"],
      Food: [
        "Crop Science",
        "Controlled Agriculture",
        "Food Engineering",
        "Biological Production",
        "Agricultural Systems",
      ],
      Earth: ["Climate & Atmosphere", "Environmental Restoration", "Resource Systems", "Resilient Infrastructure"],
      Space: [
        "Life Support",
        "Habitation",
        "Space Agriculture",
        "In-Situ Resources",
        "Energy in Space",
        "Human Health in Space",
      ],
    },
  },
  {
    href: "/research",
    label: "Research",
    items: ["Publications", "Research Programs", "Methods", "Models & Data", "Open Research"],
    sections: [
      {
        title: "More from Research",
        base: "/research",
        items: ["Collaborations", "Clinical Studies", "Research Standards", "Research News", "Research Careers"],
      },
      {
        title: "Research Resources",
        base: "/research",
        items: ["Data", "Code & Tools", "Protocols", "Research Library"],
      },
    ],
  },
  {
    href: "/company",
    label: "Company",
    items: ["Purpose", "Principles", "How We Work", "Governance"],
    sections: [
      {
        title: "More from VARL",
        base: "",
        items: ["Newsroom", "Careers", "Locations", "Collaborations", "Security & Privacy", "Contact"],
      },
    ],
  },
];

export const quickLinks = [
  { href: "/work/human", label: "Human" },
  { href: "/work/energy", label: "Energy" },
  { href: "/research#models-and-data", label: "Models & Data" },
  { href: "/research/publications", label: "Publications" },
  { href: "/company/principles", label: "Principles" },
  { href: "/company/how-we-work", label: "How We Work" },
];

/* ───────────── Header görünümü ─────────────
 * Apple gibi: sayfa, header'ın temasını bildirir; header kendi durumunu (kaydırma, açık/kapalı) yönetir.
 * "hero": sayfa en üstteyken header şeffaf ve beyaz yazılı (hero header'ın altına uzanır), kaydırınca normal.
 */
export type HeaderTheme = "default" | "hero";
const heroPages = ["/work/human"];
export const headerThemeFor = (pathname: string): HeaderTheme =>
  heroPages.some((p) => pathname === p || pathname.startsWith(p + "/")) ? "hero" : "default";

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// Research topics live on the overview; publications have a dedicated page.
const researchAnchors: Record<string, string> = {
  "research-programs": "programs",
  methods: "methods",
  "models-and-data": "models-and-data",
  "open-research": "open-research",
  data: "data",
  "code-and-tools": "code-and-tools",
  protocols: "protocols",
  "research-library": "research-library",
};

export function menuItemHref(base: string, label: string): string {
  const item = slug(label);
  if (base === "/work/ai") return `${base}#${item === "the-model" ? "models" : item}`;
  const anchor = base === "/research" ? researchAnchors[item] : undefined;
  return anchor ? "/research#" + anchor : base + "/" + item;
}

/* ───────────── Arama ───────────── */

export type SearchEntry = {
  label: string;
  href: string;
  /** Nerede olduğu: ["Work", "Human"] gibi */
  path: string[];
};

/** Menüdeki tüm bağlantılardan tek bir arama dizini üretir */
function buildIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  const seen = new Set<string>();
  const add = (e: SearchEntry) => {
    if (seen.has(e.href)) return;
    seen.add(e.href);
    out.push(e);
  };

  for (const m of menu) {
    add({ label: m.label, href: m.href, path: [] });
    for (const item of m.items) {
      add({ label: item, href: menuItemHref(m.href, item), path: [m.label] });
      for (const sub of m.perItem?.[item] ?? []) {
        add({ label: sub, href: menuItemHref(`${m.href}/${slug(item)}`, sub), path: [m.label, item] });
      }
    }
    for (const s of m.sections ?? []) {
      for (const item of s.items) {
        add({ label: item, href: menuItemHref(s.base, item), path: [m.label, s.title] });
      }
    }
  }
  return out;
}

export const searchIndex: SearchEntry[] = buildIndex();

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9 ]+/g, " ").trim();

/**
 * Basit puanlı arama: tam eşleşme > başlangıç > kelime başı > içerir > yol (path) eşleşmesi.
 * Birden fazla kelime yazılırsa hepsinin geçmesi gerekir.
 */
export function search(query: string, limit = 6): SearchEntry[] {
  const q = norm(query);
  if (!q) return [];
  const terms = q.split(/\s+/);

  const scored = searchIndex
    .map((e) => {
      const label = norm(e.label);
      const path = norm(e.path.join(" "));
      let score = 0;
      for (const t of terms) {
        let s = 0;
        if (label === t) s = 10;
        else if (label.startsWith(t)) s = 6;
        else if (label.split(" ").some((w) => w.startsWith(t))) s = 4;
        else if (label.includes(t)) s = 2;
        else if (path.split(" ").some((w) => w.startsWith(t))) s = 1;
        if (s === 0) return null; // her kelime bir yerde geçmeli
        score += s;
      }
      // Kısa etiketler öne: "Energy" > "Energy in Space"
      score -= label.length / 100;
      return { e, score };
    })
    .filter((x): x is { e: SearchEntry; score: number } => x !== null)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((x) => x.e);
}
