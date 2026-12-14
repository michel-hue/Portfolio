import Image from "next/image";
import type { ListProject } from "@/lib/types";
import { Button } from "../Button";
import styles from "./ProjectDetail.module.css";

type ProjectDetailProps = {
  project: ListProject;
  headingId: string;
  /** h1 sur la page dédiée, h2 dans la fenêtre de détail. */
  headingAs?: "h1" | "h2";
  priority?: boolean;
};

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className={styles.blockTitle}>{title}</h3>
      {children}
    </div>
  );
}

/** Contenu détaillé d'un projet, partagé entre la fenêtre et la page dédiée. */
export function ProjectDetail({ project, headingId, headingAs: Heading = "h2", priority }: ProjectDetailProps) {
  const hasProblem = Boolean(project.contextBody);
  const hasFeatures = project.features.length > 0 || Boolean(project.role);

  return (
    <article>
      <div className={styles.media}>
        {project.coverUrl ? (
          <Image
            src={project.coverUrl}
            alt={`Capture du projet ${project.title}`}
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            priority={priority}
            className={styles.image}
          />
        ) : (
          <div className={styles.generated} aria-hidden="true">
            {project.title}
          </div>
        )}
      </div>

      <div className={styles.meta}>
        {project.context && <span>{project.context}</span>}
        <span>{project.category}</span>
        {project.year && <span>{project.year}</span>}
      </div>

      <Heading id={headingId} className={styles.title}>
        {project.title}
      </Heading>

      <p className={styles.summary}>{project.summary}</p>

      {(hasProblem || hasFeatures) && (
        <div className={styles.columns}>
          {hasProblem && (
            <DetailBlock title="Problème résolu">
              <p className={styles.text}>{project.contextBody}</p>
            </DetailBlock>
          )}

          {hasFeatures && (
            <DetailBlock title={project.role ? "Ma contribution" : "Fonctionnalités"}>
              {project.role && <p className={styles.role}>{project.role}</p>}
              <ul className={styles.features}>
                {project.features.map((feature) => (
                  <li key={feature.title} className={styles.feature}>
                    <span aria-hidden="true" className={styles.bullet} />
                    <span>
                      <strong className={styles.featureTitle}>{feature.title}</strong>
                      {feature.description && ` — ${feature.description}`}
                    </span>
                  </li>
                ))}
              </ul>
            </DetailBlock>
          )}
        </div>
      )}

      {project.technologies.length > 0 && (
        <div className={styles.stack}>
          <DetailBlock title="Technologies">
            <ul className={styles.tags}>
              {project.technologies.map((tech) => (
                <li key={tech} className={styles.tag}>
                  {tech}
                </li>
              ))}
            </ul>
          </DetailBlock>
        </div>
      )}

      {(project.appUrl || project.sourceUrl) && (
        <div className={styles.actions}>
          {project.appUrl && (
            <Button href={project.appUrl} variant="primary" size="lg" icon="→" external>
              Voir l’application
            </Button>
          )}
          {project.sourceUrl && (
            <Button href={project.sourceUrl} variant="ghost" size="lg" icon="→" external>
              Code sur GitHub
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
