import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HomeFilm from "./home-film";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: "VARL",
  description:
    "VARL is a research company advancing artificial intelligence and exploring new possibilities for health, energy, water and our planet.",
};

export default function Home() {
  return (
    <main className={styles.home}>
      <div className={styles.opening}>
      <section className={styles.statement} aria-labelledby="home-title">
        <h1 id="home-title">
          VARL is a research company working to move beyond today’s limits.
        </h1>{" "}
        <p>
          We’re advancing artificial intelligence, exploring new ways to heal
          and working toward abundant energy, clean water and a healthier planet.
        </p>
      </section>

      <article className={styles.story} aria-labelledby="human-title">
        <Link href="/work/human" className={styles.imageLink} aria-label="Explore VARL Human">
          <Image
            src="/photos/hero2.jpg"
            alt="A close view of the intricate structures of biological tissue."
            fill
            loading="eager"
            sizes="(max-width: 700px) calc(225vw - 90px), (max-width: 1216px) calc(100vw - 96px), 1120px"
            className={styles.image}
          />
        </Link>
        <div className={styles.caption}>
          <h2 id="human-title">
            <Link href="/work/human">Treat disease. Restore what’s lost.</Link>
          </h2>
          <p>
            VARL Human is building personal digital twins: computer models of
            how your genes, cells and organs work together. We’re developing
            them to understand what drives disease in each person and design
            treatments around their biology.
          </p>
          <p>
            Our goal is a treatment for every disease and a way to restore
            every lost function. We’re pursuing new ways to stop disease,
            regenerate damaged tissue and restore what illness or injury has
            taken away.
          </p>
          <Link href="/work/human" className={styles.readMore}>Discover VARL Human</Link>
        </div>
      </article>
      </div>

      <section className={styles.discovery} aria-labelledby="research-title">
        <HomeFilm />
        <div className={styles.discoveryInner}>
          <div className={styles.discoveryCopy}>
            <h2 id="research-title">Understand first. Then change.</h2>
            <p>
              A better answer starts with understanding the problem. We look at
              how things work, what connects them and where a change could make
              a difference. Then we test our ideas against reality. When the
              tools we need don’t exist, we build them.
            </p>
            <Link href="/research" className={`${styles.readMore} ${styles.filmLink}`}>Explore our research</Link>
          </div>
        </div>
      </section>

      <section className={styles.purpose} aria-labelledby="company-title">
        <div className={styles.portraits}>
          <div className={styles.portrait}>
            <Image src="/photos/5.jpg" alt="A child smiling outdoors." fill sizes="(max-width: 700px) 30vw, 170px" className={styles.childPortrait} />
          </div>
          <div className={styles.portrait}>
            <Image src="/photos/1.jpg" alt="A person smiling in the shadows." fill sizes="(max-width: 700px) 30vw, 170px" className={styles.adultPortrait} />
          </div>
          <div className={styles.portrait}>
            <Image src="/photos/2.jpg" alt="A smiling person in a garden." fill sizes="(max-width: 700px) 30vw, 170px" className={styles.olderPortrait} />
          </div>
        </div>
        <div className={styles.purposeCopy}>
          <h2 id="company-title">People are the reason.</h2>
          <p>
            We choose problems for the difference solving them could make in
            people’s lives. That responsibility shapes the company we’re
            building. We bring different minds to the same table, question our
            own assumptions and consider the consequences of what we create.
          </p>
          <Link href="/company" className={styles.readMore}>Get to know VARL</Link>
        </div>
      </section>
    </main>
  );
}
