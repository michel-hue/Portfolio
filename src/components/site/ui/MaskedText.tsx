"use client";

import { motion } from "motion/react";
import styles from "./MaskedText.module.css";

type MaskedTextProps = {
  /** Une entrée par ligne : chaque ligne monte depuis un masque. */
  lines: React.ReactNode[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
  /** Délai avant la première ligne, en secondes. */
  delay?: number;
};

/** Apparition ligne par ligne, façon « révélation » éditoriale. */
export function MaskedText({ lines, as: Tag = "h2", className, id, delay = 0 }: MaskedTextProps) {
  return (
    <Tag className={className} id={id}>
      {lines.map((line, index) => (
        <span key={index} className={styles.mask}>
          <motion.span
            data-reveal=""
            className={styles.line}
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: delay + index * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
