/**
 * Découpe un intitulé en deux lignes pour le titre géant du hero :
 * 1ʳᵉ ligne = premier mot ; 2ᵉ ligne = mots suivants, le dernier étant surligné.
 * « Développeur web et mobile » → { first: "Développeur", rest: "web et", highlight: "mobile" }.
 */
export function splitHeroTitle(title: string): { first: string; rest: string; highlight: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return { first: "", rest: "", highlight: words[0] ?? "" };
  const highlight = words[words.length - 1];
  return { first: words[0], rest: words.slice(1, -1).join(" "), highlight };
}

/** Découpe un texte en paragraphes (lignes vides) ; ignore les paragraphes vides. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Ajoute un point final si la phrase n'a pas de ponctuation finale. */
export function withPeriod(text: string): string {
  const trimmed = text.trim();
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}
