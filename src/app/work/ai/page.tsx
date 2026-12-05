import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Artificial Intelligence — VARL",
  description:
    "VARL is working toward a single, safe superintelligence: one model that can keep learning, making discoveries, and expanding what people can do.",
};

const areas = [
  {
    id: "ai-for-everyone",
    title: "AI for Everyone",
    text: "Intelligence should expand what people can do. We’re working to make the capabilities of one general intelligence useful in everyday life, and available to people wherever they are.",
  },
  {
    id: "models",
    title: "The Model",
    text: "We’re pursuing a model that can develop new understanding across disciplines and continue its own development. Safety is part of that ambition, built into how its capabilities grow.",
  },
  {
    id: "developer-tools",
    title: "Developer Tools",
    text: "We want others to build with this intelligence. Our work includes tools that will let people bring the model’s capabilities into their own applications and create things we haven’t imagined.",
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
            We’re working toward a single, safe superintelligence. One model
            that can learn beyond what we teach it, make discoveries, and
            continue its own development. Our ambition is the last model we
            need to build—and new possibilities for everyone.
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
