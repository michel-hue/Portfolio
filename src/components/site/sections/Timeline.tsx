import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./Timeline.module.css";

type TimelineEntry = {
  key: string;
  period: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  link: { href: string; label: string } | null;
};

type TimelineProps = {
  experiences: { id: number; period: string; title: string; description: string | null; kind: string }[];
  certifications: {
    id: number;
    name: string;
    issuer: string;
    issuedAt: string | null;
    credentialId: string | null;
    /** Lien de vérification, ou PDF déposé depuis l'admin. */
    viewUrl: string | null;
  }[];
};

export function Timeline({ experiences, certifications }: TimelineProps) {
  const fromExperience = (kind: string): TimelineEntry[] =>
    experiences
      .filter((item) => item.kind === kind)
      .map((item) => ({
        key: `exp-${item.id}`,
        period: item.period,
        title: item.title,
        subtitle: null,
        description: item.description,
        link: null,
      }));

  const groups: { label: string; items: TimelineEntry[] }[] = [
    { label: "Expériences", items: fromExperience("work") },
    { label: "Formations", items: fromExperience("education") },
    {
      label: "Certifications",
      items: certifications.map((cert) => ({
        key: `cert-${cert.id}`,
        period: cert.issuedAt,
        title: cert.name,
        subtitle: [cert.issuer, cert.credentialId && `N° ${cert.credentialId}`].filter(Boolean).join(" · "),
        description: null,
        link: cert.viewUrl ? { href: cert.viewUrl, label: "Voir la certification" } : null,
      })),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <section id="parcours" className={styles.section} aria-labelledby="parcours-titre">
      <div className="container">
        <SectionHeading
          label="Parcours"
          title="Expériences, formations et certifications."
          id="parcours-titre"
        />

        <div className={styles.groups}>
          {groups.map((group) => (
            <div key={group.label} className={styles.group}>
              <h3 className={styles.groupTitle}>{group.label}</h3>

              <ol className={styles.list}>
                {group.items.map((item) => (
                  <li key={item.key} className={styles.item}>
                    <span aria-hidden="true" className={styles.dot} />
                    <Reveal>
                      {item.period && <p className={styles.period}>{item.period}</p>}
                      <h4 className={styles.title}>{item.title}</h4>
                      {item.subtitle && <p className={styles.subtitle}>{item.subtitle}</p>}
                      {item.description && <p className={styles.description}>{item.description}</p>}
                      {item.link && (
                        <a
                          href={item.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.link}
                        >
                          {item.link.label}
                          <span className="visually-hidden"> {item.title}</span>{" "}
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
