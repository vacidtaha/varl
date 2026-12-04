"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import styles from "./home.module.css";

export default function HomeFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userChoice = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      const allowed = userChoice.current ?? !motion.matches;
      if (visible && !document.hidden && allowed) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.15 });
    observer.observe(video);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userChoice.current = true;
      video.play().catch(() => {});
    } else {
      userChoice.current = false;
      video.pause();
    }
  };

  return (
    <>
      <div className={styles.filmMedia}>
        <video
          id="research-film"
          ref={videoRef}
          src="/videos/research-film.mp4"
          poster="/photos/research-film.jpg"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <button
        className={styles.filmToggle}
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause film" : "Play film"}
        aria-controls="research-film"
      >
        {playing ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
      </button>
    </>
  );
}
