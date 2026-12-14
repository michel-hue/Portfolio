/** Sections de la page d'accueil, dans l'ordre de la page. */
export const NAVIGATION = [
  { href: "#a-propos", label: "À propos" },
  { href: "#competences", label: "Compétences" },
  { href: "#projets", label: "Projets" },
  { href: "#parcours", label: "Parcours" },
  { href: "#contact", label: "Contact" },
] as const;

export const SECTION_IDS: readonly string[] = NAVIGATION.map((item) => item.href.slice(1));

/** Ancre de l'accueil : `#id` sur l'accueil, `/#id` ailleurs. */
export function toHref(hash: string, pathname: string): string {
  return pathname === "/" ? hash : `/${hash}`;
}

/** Initiales des deux premiers mots du nom (« Archange YEBOUET » → « AY »). */
export function initialsOf(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}
