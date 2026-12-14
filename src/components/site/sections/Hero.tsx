"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Button } from "../Button";
import { Magnetic } from "../ui/Magnetic";
import { MaskedText } from "../ui/MaskedText";
import { Marquee } from "../ui/Marquee";
import { splitHeroTitle } from "@/lib/text";
import styles from "./Hero.module.css";

type HeroProps = {
  /** Intitulé affiché en géant (« Développeur web et mobile »). */
  role: string;
  /** Accroche en deux temps : la 2ᵉ partie est atténuée. */
  tagline: [string, string];
  resumeUrl: string | null;
  stack: string[];
};

export function Hero({ role, tagline, resumeUrl, stack }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Parallaxe : le contenu monte et s'estompe légèrement quand on quitte le hero.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -90]);
  const parallaxOpacity = useTransform(scrollYProgress, [0, 0.8], reduceMotion ? [1, 1] : [1, 0]);

  const fadeIn = (delay: number) => ({
    "data-reveal": "",
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const, delay },
  });

  const title = splitHeroTitle(role);
  const titleLines: React.ReactNode[] = [
    ...(title.first ? [title.first] : []),
    <span key="last">
      {title.rest && `${title.rest} `}
      <span className={styles.highlight}>{title.highlight}</span>
    </span>,
  ];

  return (
    <section ref={sectionRef} id="top" className={styles.hero}>
      <div aria-hidden="true" className={`bg-grid ${styles.grid}`} />

      <motion.div style={{ y: parallaxY, opacity: parallaxOpacity }} className={styles.content}>
        <MaskedText as="h1" delay={0.2} className={styles.title} lines={titleLines} />

        <div className={styles.bottom}>
          <div>
            <MaskedText
              as="p"
              delay={0.7}
              className={styles.tagline}
              lines={[tagline[0], <span key="t2" className={styles.muted}>{tagline[1]}</span>]}
            />
          </div>

          <motion.div {...fadeIn(1.1)} className={styles.actions}>
            <Magnetic>
              <Button href="#projets" variant="primary" size="lg" icon="→">
                Découvrir mes projets
              </Button>
            </Magnetic>
            <Magnetic>
              <Button href="#contact" variant="ghost" size="lg" icon="→">
                Me contacter
              </Button>
            </Magnetic>
            {resumeUrl && (
              <Magnetic>
                <Button href={resumeUrl} variant="ghost" size="lg" icon="↓" download>
                  Télécharger mon CV
                </Button>
              </Magnetic>
            )}
          </motion.div>
        </div>
      </motion.div>

      {stack.length > 0 && (
        <motion.div {...fadeIn(1.3)} className={styles.marquee}>
          <Marquee items={stack} />
        </motion.div>
      )}
    </section>
  );
}
