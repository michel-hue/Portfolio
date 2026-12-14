import Image from "next/image";
import { paragraphs } from "@/lib/text";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./About.module.css";

type AboutProps = {
  title: string;
  text: string;
  principles: { title: string; text: string }[];
  portraitUrl: string | null;
  fullName: string;
};

export function About({ title, text, principles, portraitUrl, fullName }: AboutProps) {
  return (
    <section id="a-propos" className={styles.section} aria-labelledby="a-propos-titre">
      <div className="container">
        <SectionHeading label="À propos" title={title} id="a-propos-titre" />

        <div className={styles.grid}>
          <div>
            <div className={styles.paragraphs}>
              {paragraphs(text).map((paragraph) => (
                <Reveal key={paragraph}>
                  <p>{paragraph}</p>
                </Reveal>
              ))}
            </div>

            {principles.length > 0 && (
              <ul className={styles.principles}>
                {principles.map((principle) => (
                  <li key={principle.title} className={styles.principle}>
                    <h3 className={styles.principleTitle}>{principle.title}</h3>
                    <p className={styles.principleText}>{principle.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Reveal delay={0.15}>
            <figure className={styles.photo}>
              {portraitUrl ? (
                <Image
                  src={portraitUrl}
                  alt={`Portrait de ${fullName}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 520px"
                  className={styles.image}
                />
              ) : (
                <div className={styles.placeholder} aria-hidden="true">
                  {fullName.charAt(0)}
                </div>
              )}
              <span aria-hidden="true" className={styles.dot} />
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
