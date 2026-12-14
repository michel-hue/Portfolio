import { notFoundText, pdfResponse } from "@/lib/pdf-upload";
import { getResume } from "@/lib/resume";

/** GET /cv.pdf — le CV déposé depuis l'admin (404 s'il n'y en a pas). */
export async function GET() {
  const resume = await getResume();
  if (!resume) return notFoundText("Aucun CV disponible.");
  return pdfResponse(resume.data, "CV-Archange-Yebouet.pdf", resume.updatedAt);
}
