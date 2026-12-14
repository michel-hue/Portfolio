import Image from "next/image";
import type { ListProject } from "@/lib/types";
import styles from "./ProjectList.module.css";

/** Aperçu affiché près du curseur quand on survole une ligne de projet. */
export function ProjectPreview({ project }: { project: ListProject }) {
  if (project.coverUrl) {
    return <Image src={project.coverUrl} alt="" fill sizes="320px" className={styles.previewImage} />;
  }

  return <div className={styles.previewFallback}>{project.title}</div>;
}
