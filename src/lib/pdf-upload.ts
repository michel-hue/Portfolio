import "server-only";
import { NextResponse } from "next/server";

/*
 * Outils communs aux PDF déposés depuis l'admin et servis par le site
 * (CV sur /cv.pdf, certificats sur /certifications/{id}).
 */

/** Les fonctions Vercel refusent les requêtes de plus de 4,5 Mo. */
export const MAX_PDF_BYTES = 4 * 1024 * 1024;

/** Réponse JSON jamais mise en cache (routes d'admin). */
export const noStoreJson = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Vrai si les octets commencent par la signature d'un PDF (« %PDF- »). */
export function looksLikePdf(bytes: Uint8Array) {
  return Buffer.from(bytes.subarray(0, 5)).toString("latin1") === "%PDF-";
}

/** Lit le champ multipart « file » et vérifie que c'est un vrai PDF de taille raisonnable. */
export async function readPdfUpload(
  request: Request,
): Promise<{ ok: true; bytes: Buffer } | { ok: false; response: NextResponse }> {
  const reject = (error: string) => ({ ok: false as const, response: noStoreJson({ error }, 400) });

  let file: FormDataEntryValue | null = null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return reject("Envoi invalide.");
  }
  if (!(file instanceof File)) return reject("Aucun fichier reçu.");
  if (file.type !== "application/pdf") return reject("Seuls les PDF sont acceptés.");
  if (file.size > MAX_PDF_BYTES) return reject("Fichier trop lourd : 4 Mo maximum.");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikePdf(bytes)) return reject("Ce fichier n’est pas un PDF valide.");
  return { ok: true, bytes };
}

/** Sert un PDF à afficher dans le navigateur. */
export function pdfResponse(data: Uint8Array, filename: string, updatedAt: Date) {
  return new Response(data as Uint8Array<ArrayBuffer>, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Content-Length": String(data.byteLength),
      // Le lien change (?v=…) à chaque dépôt : le navigateur peut garder une copie un moment.
      "Cache-Control": "public, max-age=300, must-revalidate",
      "Last-Modified": updatedAt.toUTCString(),
    },
  });
}

/** Réponse 404 en texte simple. */
export const notFoundText = (message: string) =>
  new Response(message, { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/** « Développement web et mobile » → « Developpement-web-et-mobile ». */
export function fileSlug(text: string) {
  return (
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "document"
  );
}
