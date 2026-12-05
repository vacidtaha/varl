import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Artificial Intelligence — VARL",
  description:
    "VARL is developing AI models and tools for people to learn, create, and build — in research and everyday life.",
};

const areas = [
  {
    id: "ai-for-everyone",
    title: "AI for Everyone",
    text: "AI should be useful beyond the lab. We’re developing tools people can use to learn, create, and work through everyday problems, with capabilities that feel clear and approachable.",
  },
  {
    id: "models",
    title: "Models",
    text: "We’re building models for our research and for the wider world. We plan to publish models so people can use them, explore their capabilities, and build new things with them.",
  },
  {
    id: "developer-tools",
    title: "Developer Tools",
    text: "We’re developing ways for builders to bring our models into their own applications. Tools and documentation that make it easier to turn an idea into something people can use.",
  },
];

export default function ArtificialIntelligence() {
  return (
    <main className="bg-white text-text [[data-theme=dark]_&]:bg-transparent">
      <div className="mx-auto max-w-[1040px] px-5 pb-20 md:px-8 md:pb-28">
        <section className="pt-16 pb-16 md:pt-24 md:pb-24" aria-labelledby="ai-title">
          <h1
            id="ai-title"
            className="text-[48px] font-medium leading-[1.05] tracking-[-0.04em] text-text-strong md:text-[72px]"
          >
            Artificial intelligence.
            <br />
            For everyone.
          </h1>
          <p className="mt-8 max-w-[680px] text-[17px] leading-relaxed text-text-secondary md:text-[19px]">
            We’re developing AI for the things people want to learn, create, and
            do. Alongside the models behind our research, we’re building models
            and tools for everyday life.
          </p>
        </section>

        <div className="flex flex-col gap-14 md:gap-16">
          {areas.map(({ id, title, text }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="grid scroll-mt-[96px] gap-4 md:grid-cols-[280px_minmax(0,1fr)] md:gap-14"
            >
              <h2
                id={`${id}-title`}
                className="text-[30px] font-medium leading-tight tracking-[-0.025em] text-text-strong"
              >
                {title}
              </h2>
              <p className="max-w-[600px] text-[17px] leading-relaxed text-text-secondary">
                {text}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
