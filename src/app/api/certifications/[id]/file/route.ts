import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db, schema } from "@/db";
import { isAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { certificationFileUrl } from "@/lib/certification-files";
import { noStoreJson, readPdfUpload } from "@/lib/pdf-upload";

/*
 * Dépôt (POST, multipart « file ») et retrait (DELETE) du PDF d'une certification.
 * Réservé à l'admin connecté. Sur le site, le bouton « Voir la certification »
 * ouvre le lien de vérification s'il existe, sinon ce PDF.
 */

type Ctx = RouteContext<"/api/certifications/[id]/file">;

async function certificationId(ctx: Ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return null;
  const [row] = await db
    .select({ id: schema.certifications.id })
    .from(schema.certifications)
    .where(eq(schema.certifications.id, id))
    .limit(1);
  return row?.id ?? null;
}

function invalidate() {
  revalidateTag(CACHE_TAGS.certificationFiles, { expire: 0 });
  revalidateTag(CACHE_TAGS.certifications, { expire: 0 });
}

export async function POST(request: Request, ctx: Ctx) {
  if (!(await isAdmin())) return noStoreJson({ error: "Session expirée : reconnecte-toi." }, 401);
  const id = await certificationId(ctx);
  if (!id) return noStoreJson({ error: "Certification introuvable." }, 404);

  const upload = await readPdfUpload(request);
  if (!upload.ok) return upload.response;
  const { bytes } = upload;

  const now = new Date();
  await db
    .insert(schema.certificationFiles)
    .values({ certificationId: id, data: bytes, size: bytes.byteLength, updatedAt: now })
    .onConflictDoUpdate({
      target: schema.certificationFiles.certificationId,
      set: { data: bytes, size: bytes.byteLength, updatedAt: now },
    });

  invalidate();
  return noStoreJson({ url: certificationFileUrl(id, now) });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  if (!(await isAdmin())) return noStoreJson({ error: "Session expirée : reconnecte-toi." }, 401);
  const id = await certificationId(ctx);
  if (!id) return noStoreJson({ error: "Certification introuvable." }, 404);

  await db.delete(schema.certificationFiles).where(eq(schema.certificationFiles.certificationId, id));
  invalidate();
  return noStoreJson({ url: null });
}
