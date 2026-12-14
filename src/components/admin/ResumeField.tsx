"use client";

import { PdfField } from "./PdfField";

/** CV (PDF) déposé directement en base, servi sur /cv.pdf. */
export function ResumeField({ defaultValue }: { defaultValue: string | null }) {
  return (
    <PdfField
      label="CV (PDF)"
      endpoint="/api/resume"
      defaultValue={defaultValue}
      emptyText="Aucun CV : les boutons « Télécharger mon CV » sont masqués."
      hint="Mis en ligne tout de suite sur /cv.pdf. PDF, 4 Mo maximum."
      confirmRemove="Retirer le CV du site ? Les boutons « Télécharger mon CV » disparaîtront."
      isLocal={(url) => url.startsWith("/cv.pdf")}
    />
  );
}
