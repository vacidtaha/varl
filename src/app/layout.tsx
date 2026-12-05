import type { Metadata, Viewport } from "next";
import { switzer } from "@/fonts";
import Header from "@/components/header";
import MobileHeader from "@/components/mobile-header";
import Footer from "@/components/footer";
import RegionBanner from "@/components/region-banner";
import "./globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Site kimliği: varl.net (metadataBase, paylaşım kartları buradan mutlak URL alır); sayfalar kendi başlığını verir
export const metadata: Metadata = {
  metadataBase: new URL("https://varl.net"),
  title: "VARL",
  applicationName: "VARL",
  description:
    "VARL is a research company working across human health, energy, water, food, Earth, and space, turning what isn’t possible today into tomorrow’s standard.",
  openGraph: {
    type: "website",
    siteName: "VARL",
    url: "https://varl.net",
    title: "VARL",
    description:
      "Research across human health, energy, water, food, Earth, and space, turning what isn’t possible today into tomorrow’s standard.",
    locale: "en_US",
  },
  // Paylaşım görseli: src/app/opengraph-image.png (1200×630) Next tarafından otomatik og:image / twitter:image olur
  twitter: { card: "summary_large_image", title: "VARL", site: "@varllabs" },
};

// Alttaki sabit ülke/bölge şeridi: şimdilik kapalı
const REGION_BANNER = false;

// Sayfa boyanmadan önce temayı uygula (ışık patlaması olmasın). Varsayılan koyu; ziyaretçi footer'dan değiştirirse kayıtlı seçim geçerli
const themeScript = `(function(){try{var t=localStorage.getItem("theme")||"dark";var r=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;document.documentElement.dataset.theme=r;document.documentElement.style.colorScheme=r}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${switzer.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* Ülke/bölge şeridi şimdilik pasif (REGION_BANNER=true ile açılır); açıkken alt boşluk 84px */}
      <body className={`min-h-full flex flex-col ${REGION_BANNER ? "pb-[84px]" : ""}`}>
        {/* Masaüstü header md ve üstü; mobil header md altı. İkisi de 48px şerit; sayfa boşluğu header yüksekliğini izler */}
        <div className="hidden md:block">
          <Header />
        </div>
        <MobileHeader />
        {children}
        <Footer />
        {REGION_BANNER && <RegionBanner />}
      </body>
    </html>
  );
}
