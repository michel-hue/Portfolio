import { ContactForm } from "../ContactForm";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./Contact.module.css";

type ContactProps = {
  email: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  resumeUrl: string | null;
  responseTime: string;
};

type ContactLink = { label: string; text: string; href: string; kind: "mail" | "external" | "download" };

export function Contact({ email, githubUrl, linkedinUrl, resumeUrl, responseTime }: ContactProps) {
  const links = (
    [
      { label: "Email", text: email, href: email ? `mailto:${email}` : "", kind: "mail" },
      { label: "LinkedIn", text: "Mon profil LinkedIn", href: linkedinUrl ?? "", kind: "external" },
      { label: "GitHub", text: "Mon compte GitHub", href: githubUrl ?? "", kind: "external" },
      { label: "CV", text: "Télécharger mon CV", href: resumeUrl ?? "", kind: "download" },
    ] satisfies ContactLink[]
  ).filter((link) => link.href);

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-titre">
      <div className="container">
        <SectionHeading
          label="Contact"
          title="Un projet, une question ? Parlons-en."
          id="contact-titre"
        />

        <div className={styles.grid}>
          <Reveal>
            <ul className={styles.links}>
              {links.map((link) => (
                <li key={link.label}>
                  <p className={styles.label}>{link.label}</p>
                  <a
                    href={link.href}
                    target={link.kind === "mail" ? undefined : "_blank"}
                    rel={link.kind === "mail" ? undefined : "noopener noreferrer"}
                    download={link.kind === "download" ? "" : undefined}
                    className={styles.link}
                  >
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <ContactForm responseTime={responseTime} email={email} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
