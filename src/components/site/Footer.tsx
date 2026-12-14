import { NAVIGATION } from "@/lib/navigation";
import { getCurrentYear } from "@/lib/year";
import styles from "./Footer.module.css";

type FooterProps = {
  fullName: string;
  role: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
};

export async function Footer({ fullName, role, githubUrl, linkedinUrl }: FooterProps) {
  const year = await getCurrentYear();
  const socials = [
    { label: "LinkedIn", href: linkedinUrl },
    { label: "GitHub", href: githubUrl },
  ].filter((social): social is { label: string; href: string } => Boolean(social.href));

  return (
    <footer className={styles.footer}>
      <div className={`${styles.row} ${styles.top}`}>
        <div>
          <p className={styles.name}>{fullName}</p>
          <p className={styles.role}>{role}</p>
        </div>

        <nav aria-label="Pied de page">
          <ul className={styles.links}>
            {NAVIGATION.map((item) => (
              <li key={item.href}>
                <a href={`/${item.href}`} className={styles.link}>
                  {item.label}
                </a>
              </li>
            ))}
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={`${styles.row} ${styles.bottom}`}>
        <p>
          © {year} {fullName}. Tous droits réservés.
        </p>
        <a href="#top" className={styles.link}>
          Haut de page ↑
        </a>
      </div>
    </footer>
  );
}
