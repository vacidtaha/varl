import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Technology now lives within Research. Specific routes precede the fallback.
      { source: "/technology", destination: "/research", permanent: true },
      { source: "/technology/models", destination: "/research#models-and-data", permanent: true },
      { source: "/technology/intelligence", destination: "/research#models-and-data", permanent: true },
      { source: "/technology/biology", destination: "/research#programs", permanent: true },
      { source: "/technology/matter", destination: "/research#programs", permanent: true },
      { source: "/technology/autonomy", destination: "/research#methods", permanent: true },
      { source: "/technology/engineering", destination: "/research#methods", permanent: true },
      { source: "/technology/platforms", destination: "/research#resources", permanent: true },
      { source: "/technology/safety-and-validation", destination: "/research#methods", permanent: true },
      { source: "/technology/technical-publications", destination: "/research/publications", permanent: true },
      { source: "/technology/open-technology", destination: "/research#open-research", permanent: true },
      { source: "/technology/developer-resources", destination: "/research#resources", permanent: true },
      { source: "/technology/documentation", destination: "/research#resources", permanent: true },
      { source: "/technology/apis-and-tools", destination: "/research#resources", permanent: true },
      { source: "/technology/open-source", destination: "/research#open-research", permanent: true },
      { source: "/technology/system-status", destination: "/research", permanent: true },
      { source: "/technology/:path*", destination: "/research", permanent: true },

      // Restored Research topics remain accessible from existing navigation links.
      { source: "/research/collaborations", destination: "/research#collaborations", permanent: true },
      { source: "/research/clinical-studies", destination: "/research#clinical-studies", permanent: true },
      { source: "/research/research-standards", destination: "/research#research-standards", permanent: true },
      { source: "/research/research-news", destination: "/research#research-news", permanent: true },
      { source: "/research/research-careers", destination: "/research#research-careers", permanent: true },

      // Keep existing Research links working while their content lives on the overview.
      { source: "/research/research-programs", destination: "/research#programs", permanent: true },
      { source: "/research/methods", destination: "/research#methods", permanent: true },
      { source: "/research/models-and-data", destination: "/research#models-and-data", permanent: true },
      { source: "/research/open-research", destination: "/research#open-research", permanent: true },
      { source: "/research/data", destination: "/research#data", permanent: true },
      { source: "/research/code", destination: "/research#code-and-tools", permanent: true },
      { source: "/research/code-and-tools", destination: "/research#code-and-tools", permanent: true },
      { source: "/research/protocols", destination: "/research#protocols", permanent: true },
      { source: "/research/research-library", destination: "/research#research-library", permanent: true },
    ];
  },
};

export default nextConfig;
