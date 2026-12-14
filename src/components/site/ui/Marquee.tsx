import styles from "./Marquee.module.css";

/** Bandeau défilant. La liste est dupliquée pour une boucle sans coupure. */
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className={`marquee ${styles.marquee}`} role="group" aria-label="Technologies">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className={styles.list} aria-hidden={copy === 1 ? "true" : undefined}>
            {items.map((item) => (
              <li key={item} className={styles.item}>
                <span className={styles.text}>{item}</span>
                <span aria-hidden="true" className={styles.dot} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
