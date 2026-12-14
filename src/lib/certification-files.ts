import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import { CACHE_TAGS } from "./cache-tags";

/** Adresse publique du PDF d'une certification ; `?v=` change à chaque dépôt. */
export const certificationFileUrl = (id: number, updatedAt: Date) =>
  `/certifications/${id}?v=${updatedAt.getTime()}`;

/** PDF d'une certification et son intitulé, ou null. Mis en cache jusqu'au prochain dépôt/retrait. */
export async function getCertificationFile(id: number) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.certificationFiles);

  const [row] = await db
    .select({
      data: schema.certificationFiles.data,
      updatedAt: schema.certificationFiles.updatedAt,
      name: schema.certifications.name,
    })
    .from(schema.certificationFiles)
    .innerJoin(schema.certifications, eq(schema.certifications.id, schema.certificationFiles.certificationId))
    .where(eq(schema.certificationFiles.certificationId, id))
    .limit(1);
  if (!row) return null;
  return { data: new Uint8Array(row.data), updatedAt: row.updatedAt, name: row.name };
}
