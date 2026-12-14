"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useActiveSection } from "@/hooks/useActiveSection";
import { NAVIGATION, SECTION_IDS, toHref } from "@/lib/navigation";
import styles from "./Header.module.css";

type HeaderProps = {
  initials: string;
  resumeUrl: string | null;
};

/** En-tête fixe, transparent en haut de page puis sur fond flouté au défilement : initiales, navigation par ancres, CV, menu mobile plein écran. */
export function Header({ initials, resumeUrl }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(pathname === "/" ? SECTION_IDS : []);

  // Dès qu’on défile, l’en-tête prend un fond pour ne pas se mêler au contenu.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Ferme le menu après une navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Au clic sur un lien du menu, le focus suit la section visée (pas de retour au bouton).
  const returnFocusRef = useRef(true);

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    returnFocusRef.current = true;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      // Focus piégé entre le bouton « Fermer » et les liens du menu.
      const overlay = document.getElementById("menu-mobile");
      const focusables = [toggle, ...(overlay?.querySelectorAll<HTMLElement>("a[href]") ?? [])].filter(
        (el): el is HTMLElement => Boolean(el),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (returnFocusRef.current) toggle?.focus();
    };
  }, [open]);

  function chooseLink(href: string) {
    returnFocusRef.current = false;
    setOpen(false);
    // Le focus clavier repart de la section choisie.
    const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  }

  return (
    <header className={styles.header} data-scrolled={scrolled && !open ? "" : undefined}>
      <div className={styles.bar}>
        <a href={toHref("#top", pathname)} aria-label="Retour en haut de la page" className={styles.logo}>
          {initials}
          <span className={styles.dot} />
        </a>

        <nav aria-label="Navigation principale" className={styles.nav}>
          <ul className={styles.navList}>
            {NAVIGATION.map((item) => {
              const isActive = active === item.href.slice(1);
              return (
                <li key={item.href}>
                  <a
                    href={toHref(item.href, pathname)}
                    aria-current={isActive ? "true" : undefined}
                    className={`link-underline ${styles.navLink}`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {resumeUrl && (
          <a href={resumeUrl} download target="_blank" rel="noopener noreferrer" className={styles.cv}>
            CV <span aria-hidden="true">↓</span>
          </a>
        )}

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          data-open={open ? "" : undefined}
          className={styles.toggle}
        >
          <span aria-hidden="true" className={styles.burger}>
            <span className={styles.line} />
            <span className={styles.line} />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Navigation mobile" className={styles.overlayNav}>
              <ul className={styles.overlayList}>
                {NAVIGATION.map((item, index) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.08 + index * 0.05 }}
                  >
                    <a
                      href={toHref(item.href, pathname)}
                      onClick={() => chooseLink(toHref(item.href, pathname))}
                      className={styles.overlayLink}
                    >
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              {resumeUrl && (
                <motion.a
                  href={resumeUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.overlayCv}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.08 + NAVIGATION.length * 0.05 }}
                >
                  Télécharger mon CV <span aria-hidden="true">↓</span>
                </motion.a>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
