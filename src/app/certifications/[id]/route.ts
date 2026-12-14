import { getCertificationFile } from "@/lib/certification-files";
import { fileSlug, notFoundText, pdfResponse } from "@/lib/pdf-upload";

/** GET /certifications/{id} — PDF d'une certification déposé depuis l'admin. */
export async function GET(_request: Request, ctx: RouteContext<"/certifications/[id]">) {
  const { id } = await ctx.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return notFoundText("Certification introuvable.");

  const file = await getCertificationFile(numericId);
  if (!file) return notFoundText("Aucun document pour cette certification.");
  return pdfResponse(file.data, `Certification-${fileSlug(file.name)}.pdf`, file.updatedAt);
}
