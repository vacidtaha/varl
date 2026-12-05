"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import styles from "./mobile-digital-twin.module.css";
import { SCENES, clamp, sampleTwinScroll } from "./mobile-twin-timeline";

type Note = { label: string; body: string };


function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getServerMotionSnapshot = () => true;

function Poster({ name, label }: { name: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <p className={styles.imageFallback}>{label}</p>
  ) : (
    <Image
      src={"/photos/human/" + name + ".jpg"}
      alt=""
      fill
      sizes="300px"
      className={styles.imageContent}
      onError={() => setFailed(true)}
    />
  );
}

function Copy({ note, id }: { note: Note; id: string }) {
  return (
    <div className={styles.copy}>
      <h3 id={id}>{note.label.replaceAll("\n", " ")}</h3>
      <p>{note.body}</p>
    </div>
  );
}

export default function MobileDigitalTwin({ notes }: { notes: Note[] }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const counter = useRef<HTMLParagraphElement>(null);
  const trialState = useRef<HTMLParagraphElement>(null);
  const candidates = useRef<HTMLOListElement>(null);
  const viewport = useRef<HTMLSpanElement>(null);
  const requestedTime = useRef(0);
  const seekToScroll = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, getMotionSnapshot, getServerMotionSnapshot);
  const scene = SCENES[active];

  useEffect(() => {
    const element = root.current;
    const visual = stage.current;
    const probe = viewport.current;
    if (!element || !visual || !probe) return;
    let frame = 0;
    let inRange = false;
    let chapterEnds: number[] = [];
    let transitionDistance = 180;
    let counterRange = [0, 1];
    let candidateRange = [0, 1];
    const states = Array.from(candidates.current?.querySelectorAll<HTMLElement>("strong") ?? []);
    const result = element.querySelector<HTMLElement>("[data-comparison-result]");
    const put = (node: HTMLElement | null, value: string) => {
      if (node && node.textContent !== value) node.textContent = value;
    };
    const localProgress = (range: number[], scroll: number) =>
      reducedMotion ? 1 : clamp((scroll - range[0]) / Math.max(1, range[1] - range[0]));

    const update = () => {
      frame = 0;
      if (!inRange || !chapterEnds.length) return;
      const scroll = window.scrollY;
      const pose = sampleTwinScroll(scroll, chapterEnds, transitionDistance);
      setActive(current => current === pose.active ? current : pose.active);
      requestedTime.current = pose.time;
      seekToScroll.current();

      // The explanatory data follows the same scroll position, with no elapsed-time clock.
      const trials = localProgress(counterRange, scroll);
      const count = Math.max(1, Math.round(3185 * trials ** 3));
      put(counter.current, count.toLocaleString("en-US"));
      put(trialState.current, trials === 1 ? "Promising" : count === 1 ? "Ineffective" : "Testing");
      const comparison = localProgress(candidateRange, scroll);
      states.forEach((status, index) => {
        const complete = comparison >= 0.45 + index * 0.06;
        put(status, complete ? index === 4 ? "Passed" : "Failed" : "Testing");
        status.toggleAttribute("data-testing", !complete);
      });
      put(result, comparison >= 0.93
        ? "1 of 48,000+ parallel simulations passed."
        : "48,000+ possibilities. Testing what could work for you.");
    };
    const schedule = () => {
      if (inRange && !frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      const scroll = window.scrollY;
      const stableHeight = probe.getBoundingClientRect().height;
      const readingLine = 48 + visual.getBoundingClientRect().height + 32;
      transitionDistance = Math.min(220, Math.max(140, stableHeight * 0.24));
      chapterEnds = Array.from(element.querySelectorAll<HTMLElement>("[data-twin-chapter]"))
        .map(chapter => chapter.getBoundingClientRect().top + scroll - readingLine);
      const rangeFor = (node: HTMLElement | null) => {
        if (!node) return [0, 1];
        const top = node.getBoundingClientRect().top + scroll;
        return [top - stableHeight + 48, top - readingLine];
      };
      counterRange = rangeFor(element.querySelector("[data-simulation]"));
      candidateRange = rangeFor(candidates.current);
      schedule();
    };
    const geometry = new ResizeObserver(measure);
    geometry.observe(element.closest("main") ?? element);
    geometry.observe(element);
    geometry.observe(visual);
    geometry.observe(probe);
    const proximity = new IntersectionObserver(([entry]) => {
      inRange = entry.isIntersecting;
      if (inRange) {
        setNear(true);
        measure();
      }
    }, { rootMargin: "600px 0px" });
    proximity.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("pageshow", measure);
    return () => {
      cancelAnimationFrame(frame);
      geometry.disconnect();
      proximity.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pageshow", measure);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const film = video.current;
    if (!film || reducedMotion || failed) return;
    // Never play: scroll is the only clock. Coalesce rapid seeks to the latest position.
    const seek = () => {
      if (film.readyState < 1 || film.seeking || !Number.isFinite(film.duration)) return;
      const time = Math.max(0, Math.min(film.duration - 1 / 24, requestedTime.current));
      const frameTime = Math.round(time * 24) / 24;
      if (Math.abs(film.currentTime - frameTime) > 1 / 48) film.currentTime = frameTime;
    };
    const loaded = () => {
      seek();
      if (film.readyState >= 2 && !film.seeking) setReady(true);
    };
    const seeked = () => {
      setReady(true);
      seek();
    };
    film.pause();
    seekToScroll.current = seek;
    film.addEventListener("loadedmetadata", loaded);
    film.addEventListener("loadeddata", loaded);
    film.addEventListener("canplay", loaded);
    film.addEventListener("seeked", seeked);
    loaded();
    return () => {
      seekToScroll.current = () => {};
      film.pause();
      film.removeEventListener("loadedmetadata", loaded);
      film.removeEventListener("loadeddata", loaded);
      film.removeEventListener("canplay", loaded);
      film.removeEventListener("seeked", seeked);
    };
  }, [near, reducedMotion, failed]);

  const showFilm = ready && !failed && !reducedMotion;

  return (
    <section ref={root} className={styles.experience} data-header-theme="dark" aria-labelledby="mobile-twin-title">
      <span ref={viewport} className={styles.viewport} aria-hidden="true" />
      <header className={styles.introduction}>
        <h2 id="mobile-twin-title">Meet your<br /><span>digital twin.</span></h2>
      </header>

      <div ref={stage} className={styles.stage}>
        <div className={styles.stageMedia}>
          {!showFilm && <Poster key={scene.poster} name={scene.poster} label={scene.label} />}
          {near && !reducedMotion && !failed && (
            <video
              ref={video}
              src="/videos/human-mobile-scroll.mp4"
              className={styles.film}
              style={{ opacity: showFilm ? 1 : 0 }}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              onLoadStart={() => setReady(false)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
        <p className={styles.stageLabel}>{scene.label}</p>

      </div>

      <div className={styles.inner}>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-personal">
          <Copy note={notes[0]} id="twin-personal" />
        </section>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-understanding">
          <Copy note={notes[1]} id="twin-understanding" />
          <p className={styles.figureLabel}>Illustrative scenario · Stage IV lung cancer</p>
        </section>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-options">
          <Copy note={notes[2]} id="twin-options" />
          <div data-simulation className={styles.simulation} aria-label="Illustrative treatment simulations">
            <p className={styles.figureLabel}>Treatment simulations</p>
            <ol className={styles.earlierTrials}>
              <li><span>1</span><span>Ineffective</span></li>
              <li><span>2</span><span>Failed</span></li>
            </ol>
            <p ref={counter} className={styles.simulationNumber}>3,185</p>
            <p ref={trialState} className={styles.promising}>Promising</p>
            <p className={styles.simulationNote}>Eligible for advanced simulation.</p>
          </div>
        </section>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-whole">
          <Copy note={notes[3]} id="twin-whole" />
        </section>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-effects">
          <Copy note={notes[4]} id="twin-effects" />
          <div className={styles.outcome}>
            <p>The promising treatment led to heart failure.</p>
            <span>Scenario set aside.</span>
          </div>
        </section>
        <section data-twin-chapter className={styles.chapter} aria-labelledby="twin-new-candidates">
          <div className={styles.copy}>
            <h3 id="twin-new-candidates">Not limited to ready answers.</h3>
            <p>
              When the existing options aren&apos;t enough, the question
              changes: what else could be developed for you? We don&apos;t think
              of the biological twin approach only as a way to compare treatment
              options. We&apos;re designing it to help develop new treatment
              candidates, starting from how the disease works in you. Not just
              to show more options, but to bring a better one to light.
            </p>
          </div>
          <p className={styles.figureLabel}>9 of 48,000+ simulations</p>
          <ol ref={candidates} className={styles.candidates} aria-label="Illustrative simulation outcomes">
            {Array.from({ length: 9 }, (_, index) => {
              const passed = index === 4;
              return (
                <li key={index}>
                  <span>{(10236 + index).toLocaleString("en-US")}</span>
                  <strong className={passed ? styles.passed : styles.failed}>{passed ? "Passed" : "Failed"}</strong>
                </li>
              );
            })}
          </ol>
          <p data-comparison-result className={styles.comparisonResult}>1 of 48,000+ parallel simulations passed.</p>
        </section>
        <section data-twin-chapter className={styles.chapter + " " + styles.conclusion} aria-labelledby="twin-life">
          <Copy note={notes[5]} id="twin-life" />
        </section>
      </div>
    </section>
  );
}

