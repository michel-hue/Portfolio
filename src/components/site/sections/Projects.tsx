import type { ListProject } from "@/lib/types";
import { ProjectList } from "../projects/ProjectList";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./Section.module.css";

export function Projects({ projects }: { projects: ListProject[] }) {
  return (
    <section id="projets" className={styles.section} aria-labelledby="projets-titre">
      <div className="container">
        <SectionHeading
          label="Projets"
          title="Une sélection de projets, de la conception au déploiement."
          id="projets-titre"
        />
        <ProjectList projects={projects} />
      </div>
    </section>
  );
}
