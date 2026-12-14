"use client";

import { motion, useScroll, useSpring } from "motion/react";
import styles from "./ScrollProgress.module.css";

/**
 * Fine barre en haut de l'écran qui indique la progression de lecture de la page.
 * Toujours rendue (même HTML côté serveur et client) ; masquée en CSS si animations réduites.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return <motion.div aria-hidden="true" style={{ scaleX }} className={styles.bar} />;
}
