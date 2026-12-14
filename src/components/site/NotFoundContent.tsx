import Link from "next/link";
import styles from "./NotFoundContent.module.css";

/** Contenu de la page 404 (copie de la référence). */
export function NotFoundContent() {
  return (
    <section className={styles.page}>
      <p className={styles.kicker}>Erreur 404</p>
      <h1 className={styles.title}>Page introuvable.</h1>
      <Link href="/" className={styles.back}>
        ← Retour à l’accueil
      </Link>
    </section>
  );
}
