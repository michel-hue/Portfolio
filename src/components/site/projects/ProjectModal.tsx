"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { ListProject } from "@/lib/types";
import { ProjectDetail } from "./ProjectDetail";
import styles from "./ProjectModal.module.css";

type ProjectModalProps = {
  project: ListProject;
  /** Doit être stable (useCallback) pour ne pas relancer les effets du focus. */
  onClose: () => void;
};

/** Fenêtre de détail accessible : Échap pour fermer, focus piégé, défilement de la page bloqué. */
export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `projet-${project.slug}-titre`;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      data-lenis-prevent
      className={styles.layer}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div aria-hidden="true" className={styles.backdrop} onClick={onClose} />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className={styles.dialog}
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 48, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={styles.top}>
          <Link href={`/projets/${project.slug}`} className={styles.full}>
            Page complète →
          </Link>
          <button ref={closeRef} type="button" onClick={onClose} className={styles.close}>
            Fermer
          </button>
        </div>

        <ProjectDetail project={project} headingId={titleId} />
      </motion.div>
    </motion.div>
  );
}
