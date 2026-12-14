import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./Skills.module.css";

type SkillsProps = {
  groups: { id: number; name: string; description: string; skills: { id: number; name: string }[] }[];
};

export function Skills({ groups }: SkillsProps) {
  return (
    <section id="competences" className={styles.section} aria-labelledby="competences-titre">
      <div className="container">
        <SectionHeading
          label="Compétences"
          title="Une pile complète, de la base à l'interface."
          id="competences-titre"
        />

        <ul>
          {groups.map((group) => (
            <li key={group.id} className={styles.row}>
              <span aria-hidden="true" className={styles.bar} />
              <Reveal>
                <div className={styles.inner}>
                  <div>
                    <h3 className={styles.title}>{group.name}</h3>
                    {group.description && <p className={styles.summary}>{group.description}</p>}
                  </div>

                  <ul className={styles.items}>
                    {group.skills.map((skill) => (
                      <li key={skill.id} className={styles.item}>
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
