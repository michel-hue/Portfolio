import "server-only";
import { asc, eq, getTableColumns } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import { CACHE_TAGS } from "./cache-tags";
import { certificationFileUrl } from "./certification-files";

/*
 * Lectures publiques, mises en cache et étiquetées.
 * L'admin invalide l'étiquette concernée après chaque modification
 * (revalidateTag), ce qui met le site à jour sans redéploiement.
 */

export async function getProfile() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.profile);

  const [row] = await db.select().from(schema.profile).limit(1);
  if (!row) {
    throw new Error("Profil introuvable en base : lance `npm run db:seed`.");
  }
  return row;
}

/** Projets publiés, triés. */
export async function getPublishedProjects() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.projects);

  return db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.published, true))
    .orderBy(asc(schema.projects.order), asc(schema.projects.id));
}

export type PublishedProject = Awaited<ReturnType<typeof getPublishedProjects>>[number];

/** Un projet publié et le suivant (pour « Projet suivant », en boucle). */
export async function getProjectWithNext(slug: string) {
  const projects = await getPublishedProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  return { project: projects[index], next };
}

export async function getSkillGroups() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.skills);

  const [groups, skills] = await Promise.all([
    db.select().from(schema.skillGroups).orderBy(asc(schema.skillGroups.order), asc(schema.skillGroups.id)),
    db.select().from(schema.skills).orderBy(asc(schema.skills.order), asc(schema.skills.id)),
  ]);

  return groups.map((group) => ({
    ...group,
    skills: skills.filter((skill) => skill.groupId === group.id),
  }));
}

/** Compétences de la liste « Stack » (teaser de l'accueil). */
export async function getStackSkills() {
  const groups = await getSkillGroups();
  return groups.flatMap((group) => group.skills.filter((s) => s.showInStack).map((s) => s.name));
}

export async function getExperiences() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.experiences);

  return db
    .select()
    .from(schema.experiences)
    .orderBy(asc(schema.experiences.order), asc(schema.experiences.id));
}

export async function getCertifications() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.certifications);

  const rows = await db
    .select({
      ...getTableColumns(schema.certifications),
      fileUpdatedAt: schema.certificationFiles.updatedAt,
    })
    .from(schema.certifications)
    .leftJoin(
      schema.certificationFiles,
      eq(schema.certificationFiles.certificationId, schema.certifications.id),
    )
    .orderBy(asc(schema.certifications.order), asc(schema.certifications.id));

  // Lien du bouton : la vérification en ligne si elle existe, sinon le PDF déposé.
  return rows.map(({ fileUpdatedAt, ...cert }) => ({
    ...cert,
    viewUrl: cert.credentialUrl ?? (fileUpdatedAt ? certificationFileUrl(cert.id, fileUpdatedAt) : null),
  }));
}
