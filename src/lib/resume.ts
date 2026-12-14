import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import { CACHE_TAGS } from "./cache-tags";

export const RESUME_ID = 1;

/** CV déposé depuis l'admin, ou null. Mis en cache jusqu'au prochain dépôt/retrait. */
export async function getResume() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.resume);

  const [row] = await db
    .select({ data: schema.resume.data, updatedAt: schema.resume.updatedAt })
    .from(schema.resume)
    .where(eq(schema.resume.id, RESUME_ID))
    .limit(1);
  if (!row) return null;
  return { data: new Uint8Array(row.data), updatedAt: row.updatedAt };
}
