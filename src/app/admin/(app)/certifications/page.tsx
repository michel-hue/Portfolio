import type { Metadata } from "next";
import { deleteCertification } from "@/actions/admin/content";
import { DeleteButton } from "@/components/admin/FormParts";
import { PageHeader } from "@/components/admin/PageHeader";
import { PdfField } from "@/components/admin/PdfField";
import { CertificationForm } from "@/components/admin/SimpleForms";
import styles from "@/components/admin/admin.module.css";
import forms from "@/components/admin/SimpleForms.module.css";
import { getAdminCertifications } from "@/lib/admin-queries";

export const metadata: Metadata = { title: "Certifications" };

export default async function AdminCertificationsPage() {
  const certifications = await getAdminCertifications();

  return (
    <>
      <PageHeader
        title="Certifications"
        subtitle="Section « C — Certifications » de la page À propos, triée par ordre croissant. Elle reste masquée tant qu’il n’y a aucune certification."
      />

      <div className={styles.stack}>
        {certifications.length === 0 && <p className={styles.empty}>Aucune certification pour l’instant.</p>}

        {certifications.map((item) => (
          <section key={item.id} className={forms.block} aria-label={item.name}>
            <div className={forms.blockHead}>
              <div className={styles.rowMain}>
                <span className={styles.rowTitle}>{item.name}</span>
                <span className={styles.rowMeta}>
                  {[item.issuer, item.issuedAt, `ordre ${item.order}`].filter(Boolean).join(" · ")}
                </span>
              </div>
              <DeleteButton action={deleteCertification} id={item.id} itemName={item.name} />
            </div>
            <details className={forms.details}>
              <summary>Modifier</summary>
              <CertificationForm certification={item} />
            </details>
            <PdfField
              label="Certificat (PDF)"
              endpoint={`/api/certifications/${item.id}/file`}
              defaultValue={item.fileUrl}
              emptyText={
                item.credentialUrl
                  ? "Aucun PDF : le bouton du site ouvre le lien de vérification."
                  : "Aucun PDF ni lien : pas de bouton « Voir la certification » sur le site."
              }
              hint={
                item.credentialUrl
                  ? "Le lien de vérification reste prioritaire sur le site. PDF, 4 Mo maximum."
                  : "Pour un certificat sans lien en ligne. Visible publiquement. PDF, 4 Mo maximum."
              }
              confirmRemove={`Retirer le PDF de « ${item.name} » ?`}
            />
          </section>
        ))}

        <section className={forms.block} aria-labelledby="nouvelle-certification">
          <h2 id="nouvelle-certification" className={styles.sectionTitle}>
            Nouvelle certification
          </h2>
          <CertificationForm />
        </section>
      </div>
    </>
  );
}
