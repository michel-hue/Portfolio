"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useFinePointer } from "@/hooks/useFinePointer";
import type { ListProject } from "@/lib/types";
import { ProjectModal } from "./ProjectModal";
import { ProjectPreview } from "./ProjectPreview";
import styles from "./ProjectList.module.css";

/**
 * Galerie en lignes éditoriales : au survol, un aperçu suit le curseur ;
 * au clic, une fenêtre de détail s'ouvre (avec un lien vers la page dédiée).
 */
export function ProjectList({ projects }: { projects: ListProject[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  // L'aperçu ne suit que la souris : au clavier, seules les lignes voisines s'atténuent.
  const [mouseOver, setMouseOver] = useState(false);
  const [selected, setSelected] = useState<ListProject | null>(null);
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const x = useSpring(mouseX, { stiffness: 200, damping: 25 });
  const y = useSpring(mouseY, { stiffness: 200, damping: 25 });

  const showPreview = finePointer && !reduceMotion;
  const previewOn = mouseOver && hovered !== null && selected === null;
  const close = useCallback(() => {
    setSelected(null);
    setHovered(null);
    setMouseOver(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <ul
        onMouseMove={(event) => {
          mouseX.set(event.clientX);
          mouseY.set(event.clientY);
        }}
        onMouseLeave={() => {
          setHovered(null);
          setMouseOver(false);
        }}
      >
        {projects.map((project, index) => {
          const dimmed = hovered !== null && hovered !== index;

          return (
            <li key={project.slug} className={styles.row}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setSelected(project);
                }}
                onMouseEnter={(event) => {
                  if (hovered === null) {
                    // Premier survol : l'aperçu apparaît sous la souris au lieu de glisser depuis le coin.
                    mouseX.set(event.clientX);
                    mouseY.set(event.clientY);
                    x.jump(event.clientX);
                    y.jump(event.clientY);
                  }
                  setHovered(index);
                  setMouseOver(true);
                }}
                onFocus={(event) => {
                  // Seulement la navigation clavier (pas le focus d'un clic ou d'un toucher).
                  if (event.currentTarget.matches(":focus-visible")) setHovered(index);
                }}
                onBlur={() => {
                  if (!mouseOver) setHovered(null);
                }}
                className={`${styles.button} ${dimmed ? styles.dimmed : ""}`}
              >
                <span className={styles.name}>{project.title}</span>
                <span className={styles.meta}>
                  {project.context && <span>{project.context}</span>}
                  <span>{project.category}</span>
                  {project.year && <span>{project.year}</span>}
                </span>
                <span aria-hidden="true" className={styles.arrow}>
                  ↗
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {showPreview && (
        <motion.div
          aria-hidden="true"
          style={{ x, y }}
          className={styles.preview}
          initial={false}
          animate={{ opacity: previewOn ? 1 : 0, scale: previewOn ? 1 : 0.9 }}
          transition={{ duration: 0.3 }}
        >
          {previewOn && hovered !== null && <ProjectPreview project={projects[hovered]} />}
        </motion.div>
      )}

      <AnimatePresence>
        {selected && <ProjectModal key={selected.slug} project={selected} onClose={close} />}
      </AnimatePresence>
    </>
  );
}
