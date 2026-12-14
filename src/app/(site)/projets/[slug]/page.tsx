import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/site/projects/ProjectDetail";
import { getProjectWithNext, getPublishedProjects } from "@/lib/queries";
import { toListProject } from "@/lib/types";
import styles from "./page.module.css";

/*
 * Les projets créés après le build n'ont pas de page pré-générée : elle est rendue
 * à la première visite (puis mise en cache). Ce rendu lit l'URL (params, header) :
 * on l'autorise à bloquer côté serveur plutôt que d'échouer.
 */
export const instant = false;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProjectWithNext(slug);
  if (!data) return {};
  const { project } = data;
  // Image de partage : opengraph-image.tsx du même dossier (capture ou carte générée).
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: { type: "article", title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const data = await getProjectWithNext(slug);
  if (!data) notFound();
  const { project, next } = data;

  const facts = [
    { label: "Durée", value: project.duration },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <div className={styles.page}>
      <Link href="/#projets" className={styles.back}>
        ← Retour aux projets
      </Link>

      <ProjectDetail project={toListProject(project)} headingId="projet-titre" headingAs="h1" priority />

      {facts.length > 0 && (
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <dt className={styles.label}>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {project.result && (
        <section className={styles.block} aria-labelledby="resultat">
          <h2 id="resultat" className={styles.label}>
            Résultat
          </h2>
          <p className={styles.result}>{project.result}</p>
        </section>
      )}

      {project.gallery.length > 0 && (
        <section className={styles.block} aria-labelledby="galerie">
          <h2 id="galerie" className={styles.label}>
            Galerie
          </h2>
          <div className={styles.gallery}>
            {project.gallery.map((url, i) => (
              <div key={url} className={styles.shot}>
                <Image
                  src={url}
                  alt={`Capture ${i + 2} du projet ${project.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 512px"
                  className={styles.shotImage}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {next && (
        <nav aria-label="Projet suivant" className={styles.next}>
          <Link href={`/projets/${next.slug}`} className={styles.nextLink}>
            <span className={styles.label}>Projet suivant</span>
            <span className={styles.nextTitle}>
              {next.title} <span aria-hidden="true">↗</span>
            </span>
          </Link>
        </nav>
      )}
    </div>
  );
}
