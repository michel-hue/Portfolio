import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { signUpload } from "@/lib/cloudinary";

/**
 * POST /api/upload
 * Renvoie une signature d'upload d'image Cloudinary. Réservé à l'admin connecté.
 * (Le CV n'y passe plus : voir /api/resume.)
 */
export async function POST() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  return NextResponse.json(signUpload(), {
    headers: { "Cache-Control": "no-store" },
  });
}
