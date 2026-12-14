import type { ProjectCategory } from "@/lib/constants";
import type { ProjectFeature } from "@/db/schema";

/** Projet tel qu'affiché dans la liste, la fenêtre et la page de détail (sérialisable). */
export type ListProject = {
  slug: string;
  title: string;
  /** Cadre : « Stage chez Syabe Technologies », « Projet personnel »… */
  context: string | null;
  /** Ma part du travail (projets d'équipe). */
  role: string | null;
  category: ProjectCategory;
  year: number | null;
  summary: string;
  contextBody: string | null;
  features: ProjectFeature[];
  technologies: string[];
  coverUrl: string | null;
  appUrl: string | null;
  sourceUrl: string | null;
};

export function toListProject(p: ListProject): ListProject {
  return {
    slug: p.slug,
    title: p.title,
    context: p.context,
    role: p.role,
    category: p.category,
    year: p.year,
    summary: p.summary,
    contextBody: p.contextBody,
    features: p.features,
    technologies: p.technologies,
    coverUrl: p.coverUrl,
    appUrl: p.appUrl,
    sourceUrl: p.sourceUrl,
  };
}
