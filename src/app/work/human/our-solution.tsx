import Reveal from "@/components/reveal";
import styles from "./human.module.css";

/**
 * Çözümümüz: sorunlardan (hikâyeler) çözüme geçiş; hemen ardından "Meet your digital twin" sahnesi başlar.
 * Apple editoryal düzeni: küçük üst başlık, kırmızı şeritli büyük başlık, altında geniş sütunda büyük gövde metni.
 * Son cümle kapanış: beyaz, kalın.
 */
const paragraphs = [
  "Your body is a complex network whose parts affect one another. To stop a disease, or to start repairing damaged tissue, we have to understand those connections. But no one can hold every relationship in their head, or try every possible treatment one at a time.",
  "That’s why we’re building your biological twin. It brings together what’s known about your genes, the proteins they produce, the non-coding regions of your DNA, your hormones, your metabolism, your epigenetics, and how you interact with your environment, in a single personal virtual model. With AI and biological simulation, it explores not only what’s happening in your body, but what an intervention could change.",
  "We can’t run billions of trials in your body. Our goal is to test those possibilities in your biological twin. To compare drug candidates that have never been tried, combinations of treatments, and pathways that could set repair in motion. To predict earlier, for example, that a candidate targeting lung cancer might harm your heart, and to develop a different treatment for you. To take the promising candidates from the virtual world into real experiments, and make the model better with every result.",
];

export default function OurSolution() {
  return (
    <section aria-labelledby="solution-heading" className={`${styles.solution} bg-white pt-28 pb-36 text-text-strong max-md:pt-16 max-md:pb-20 [[data-theme=dark]_&]:bg-black`}>
      <div className="mx-auto w-[min(976px,100vw-2*var(--edge))]">
        <Reveal threshold={0.4}>
          <h2
            id="solution-heading"
            className="text-[56px] font-semibold leading-[1.1] tracking-[-0.03em] max-md:text-[32px]"
          >
            <span
              className="inline-block rounded-[18px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
              style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
            >
              Billions of possibilities.
            </span>
            <br />
            One you.
          </h2>
        </Reveal>

        <div className="mt-16 flex max-w-[860px] flex-col gap-9 max-md:mt-10 max-md:gap-7">
          {paragraphs.map((t, i) => (
            <Reveal key={i} threshold={0.3} delay={i * 80}>
              <p className="text-[21px] leading-[1.45] tracking-[-0.01em] text-text-secondary max-md:text-[17px]">{t}</p>
            </Reveal>
          ))}
          <Reveal threshold={0.3} delay={240}>
            <p className="text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-strong max-md:text-[19px]">
              Our aim isn’t only to choose the treatment that fits you. It’s to develop a new one for you.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
