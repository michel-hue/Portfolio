import { Reveal } from "./Reveal";
import styles from "./SectionHeading.module.css";

type SectionHeadingProps = {
  label: string;
  title: React.ReactNode;
  /** Posé sur le titre, pour aria-labelledby de la section. */
  id?: string;
};

/** En-tête commun à toutes les sections : étiquette et grand titre. */
export function SectionHeading({ label, title, id }: SectionHeadingProps) {
  return (
    <div className={styles.heading}>
      <Reveal>
        <p className={styles.kicker}>{label}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
      </Reveal>
    </div>
  );
}
