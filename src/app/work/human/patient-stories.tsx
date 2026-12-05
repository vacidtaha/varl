"use client";

import { Fragment, useCallback, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import Image from "next/image";
import Reveal from "@/components/reveal";
import { useHumanCarouselMotion } from "./use-human-carousel-motion";
import styles from "./human-stories.module.css";

const AUTO_MS = 27000; // her hikâye ekranda kalma süresi

type Story = { key: string; name: string; lead: string; text: string; image: string };

/* Dört kişi, dört hikâye. Fotoğraflar kişinin hikâyesine göre eşlendi: hastane odasında ailesiyle küçük çocuk →
   Mateo; gülümseyen çocuk → Sara; fizyoterapide genç kadın → Elena; oksijen desteğiyle yatakta → Yusuf. */
const stories: Story[] = [
  {
    key: "mateo",
    name: "Mateo",
    lead: "Mateo is three years old.",
    text: "He was born with a congenital heart defect. His parents were told he would need open-heart surgery, but the waiting list was long and the risks were real. What if there was a way to simulate his heart completely, understand exactly where and why the tissue wasn’t developing correctly, and find a path that guides his body to correct the defect on its own? No operating room. No scars. That is the kind of medicine we are building toward. Not because it sounds futuristic, but because children like Mateo deserve better than a waiting list.",
    image: "/photos/patients/mateo.jpg",
  },
  {
    key: "sara",
    name: "Sara",
    lead: "Sara is seven.",
    text: "Her leukemia came back after a year in remission. The next round of chemotherapy would be harder than the first, and her doctors couldn’t say whether it would work this time. What if her treatment could be tested on a model of her own biology first, so the drug reaching her body was the one already shown to work against her cells, at a dose her body could carry? Fewer rounds. Fewer side effects. More days that feel like childhood. That is what a personal model is for. Not to replace her doctors’ judgment, but to give them a better place to start.",
    image: "/photos/patients/sara.jpg",
  },
  {
    key: "elena",
    name: "Elena",
    lead: "Elena is 23, a midfielder for a Serie B club.",
    text: "She tore her ACL on a Sunday. Her surgeon said nine months minimum, possibly a year, and even then a high chance of tearing it again. What if instead of waiting for the knee to heal on its own, you could study how her body repairs itself and design a treatment that actively supports and accelerates that specific process? Not a generic recovery plan, but one built entirely around her biology. That is what regenerative engineering means to us. Not replacing the body’s healing, but understanding it deeply enough to make it faster, stronger, and more precise.",
    image: "/photos/patients/elena.jpg",
  },
  {
    key: "yusuf",
    name: "Yusuf",
    lead: "Yusuf is 30.",
    text: "His lung cancer was found late, after months of a cough everyone assumed was nothing. The first line of treatment worked for a while, then stopped. His oncologist has two more options and no way to know which one his tumor will answer to, except to try. What if you could test them first, on a model of his cancer and his body, and see not only which one shrinks the tumor but what it costs the rest of him? Fewer guesses. Fewer weeks lost to a drug that was never going to work. That is what a personal model is for when time is the thing there is least of.",
    image: "/photos/patients/yusuf.jpg",
  },
];

function storyParagraphs(story: Story) {
  const question = story.text.indexOf("What if ");
  const conclusion = story.text.indexOf(
    story.key === "sara" ? "Fewer rounds." : story.key === "yusuf" ? "Fewer guesses." : "That is ",
  );
  return [
    story.text.slice(0, question).trimEnd(),
    story.text.slice(question, conclusion).trimEnd(),
    story.text.slice(conclusion),
  ];
}

export default function PatientStories() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const advance = useCallback(() => setI((value) => (value + 1) % stories.length), []);
  const motionAllowed = useHumanCarouselMotion(playing && !hovered, AUTO_MS, advance);
  const autoplayActive = motionAllowed && playing && !hovered;

  const go = (index: number) => {
    setPlaying(false);
    setI(index);
  };

  return (
    <section aria-labelledby="stories-heading" className="bg-white pt-24 pb-32 text-text-strong max-md:pt-14 max-md:pb-20 [[data-theme=dark]_&]:bg-black">
      <Reveal threshold={0.5} className="mx-auto w-[min(1120px,100vw-2*var(--edge))]">
        <h2 id="stories-heading" className="text-[64px] font-semibold leading-[1.12] tracking-[-0.035em] max-md:text-[34px]">
          <span
            className="inline-block rounded-[18px] bg-[#ff0a54] px-[0.22em] pb-[0.02em] text-white"
            style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
          >
            See it through their eyes.
          </span>
        </h2>
        <p className={`${styles.introduction} mt-5 max-w-[760px] text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-strong max-md:text-[20px]`}>
          They have people they love, plans, and hopes for tomorrow. Just like you.
        </p>
      </Reveal>

      <div
        role="group"
        aria-roledescription="carousel"
        aria-labelledby="stories-heading"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Reveal threshold={0.25} className={`${styles.frame} mx-auto mt-14 w-[min(1120px,100vw-2*var(--edge))]`}>
          <div className={styles.card} aria-live={autoplayActive ? "off" : "polite"}>
            <div className={styles.slides}>
              {stories.map((story, index) => (
                <article
                  key={story.key}
                  id={`human-story-${story.key}`}
                  className={styles.slide}
                  data-active={index === i}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${story.name}, ${index + 1} of ${stories.length}`}
                  aria-hidden={index !== i}
                  inert={index !== i}
                >
                  <div className={styles.copy}>
                    <div className={`${styles.storyText} text-text-secondary`}>
                      <strong className={`${styles.lead} font-semibold text-text-strong`}>{story.lead}</strong>{" "}
                      {storyParagraphs(story).map((paragraph, part) => (
                        <Fragment key={part}>
                          <p className={styles.paragraph}>{paragraph}</p>
                          {part < 2 ? " " : null}
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div className={styles.photo}>
                    <Image src={story.image} alt={story.name} fill sizes="(max-width: 767px) calc(100vw - 32px), 560px" className="object-cover" priority={index === 0} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-10 flex items-center justify-center gap-3">
          <div className="flex h-12 items-center rounded-full bg-[#f5f5f7] px-3 text-text-strong [[data-theme=dark]_&]:bg-[#1d1d1f]" role="group" aria-label="Choose a story">
            {stories.map((story, index) => (
              <button
                key={story.key}
                type="button"
                aria-pressed={index === i}
                aria-controls={`human-story-${story.key}`}
                aria-label={`Show ${story.name}’s story`}
                onFocus={() => setPlaying(false)}
                onClick={() => go(index)}
                className={styles.dotButton}
              >
                <span className={styles.dot} aria-hidden="true" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pause stories" : "Play stories"}
            className={`${styles.playButton} flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f7] text-text-strong transition-colors duration-200 hover:bg-[#e8e8ed] [[data-theme=dark]_&]:bg-[#1d1d1f] [[data-theme=dark]_&]:hover:bg-[#2a2a2d]`}
          >
            {playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
          </button>
        </div>
      </div>
    </section>
  );
}
