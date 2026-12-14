import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db, schema } from "@/db";
import { isAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { noStoreJson, readPdfUpload } from "@/lib/pdf-upload";
import { RESUME_ID } from "@/lib/resume";

/*
 * Dépôt (POST, multipart « file ») et retrait (DELETE) du CV servi sur /cv.pdf.
 * Réservé à l'admin connecté. Met aussi à jour profile.resumeUrl, que lisent
 * tous les boutons « Télécharger mon CV » du site.
 */

async function setResumeUrl(url: string | null) {
  const [existing] = await db.select({ id: schema.profile.id }).from(schema.profile).limit(1);
  if (existing) {
    await db.update(schema.profile).set({ resumeUrl: url }).where(eq(schema.profile.id, existing.id));
  }
}

function invalidate() {
  // Données effacées tout de suite : la prochaine visite relit la base.
  revalidateTag(CACHE_TAGS.resume, { expire: 0 });
  revalidateTag(CACHE_TAGS.profile, { expire: 0 });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return noStoreJson({ error: "Session expirée : reconnecte-toi." }, 401);

  const upload = await readPdfUpload(request);
  if (!upload.ok) return upload.response;
  const { bytes } = upload;

  const now = new Date();
  await db
    .insert(schema.resume)
    .values({ id: RESUME_ID, data: bytes, size: bytes.byteLength, updatedAt: now })
    .onConflictDoUpdate({
      target: schema.resume.id,
      set: { data: bytes, size: bytes.byteLength, updatedAt: now },
    });

  const url = `/cv.pdf?v=${now.getTime()}`;
  await setResumeUrl(url);
  invalidate();
  return noStoreJson({ url });
}

export async function DELETE() {
  if (!(await isAdmin())) return noStoreJson({ error: "Session expirée : reconnecte-toi." }, 401);

  await db.delete(schema.resume).where(eq(schema.resume.id, RESUME_ID));
  await setResumeUrl(null);
  invalidate();
  return noStoreJson({ url: null });
}
