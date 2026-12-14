# Refonte « une seule page », copie conforme de la référence — design

Date : 2026-12-03 · Statut : à valider

## Intention

Le propriétaire veut que son portfolio soit **visuellement identique** à la référence
`C:\Users\Terebei\Desktop\Teams\portfolio18\portfolio` (React + Vite + Tailwind + Framer Motion + Lenis) :
mêmes couleurs de fond, mêmes polices, mêmes mises en page, mêmes animations.
**Une seule différence : le vert `#c6f432` devient son terracotta `#a24b2b`.**
Le site devient une page unique, sauf le détail des projets, qui garde sa page.
Le contenu reste le sien (il vient de la base, géré par l'admin).

## Objectifs

1. **Copie conforme** de la référence, élément par élément :
   - `Header` : initiales + point accent, nav par ancres avec soulignement animé et section active, bouton « CV ↓ », menu mobile plein écran ;
   - `ScrollProgress` : fine barre en haut de l'écran ;
   - `Hero` : grille de fond masquée, ligne mono « Prénom Nom / Portfolio 2026 », titre géant ligne par ligne avec un mot dans un pavé accent, accroche en deux tons, intro, 3 boutons aimantés, parallaxe en sortie, bandeau défilant des technologies ;
   - `01 À propos` : paragraphes, liste de principes numérotés, photo 4/5 arrondie avec pastille accent ;
   - `02 Compétences` : lignes par catégorie, barre accent au survol, pastilles mono ;
   - `03 Projets` : lignes éditoriales, aperçu qui suit le curseur, lignes voisines atténuées, **fenêtre de détail au clic** avec lien « Page complète → » ;
   - `04 Parcours` : groupes avec titre sticky, frise verticale avec pastilles accent ;
   - `05 Contact` : liens en grand (email, LinkedIn, GitHub, CV) + formulaire à filets ;
   - `Footer`, page `404`, page projet `/projets/[slug]` (« ← Retour aux projets » + même contenu que la fenêtre) ;
   - défilement doux (Lenis), fondu entre pages, tout désactivé avec `prefers-reduced-motion`.
2. **Couleurs** : celles de la référence, accent remplacé.

   | Token | Valeur |
   |---|---|
   | fond `--bg` | `#e9e6dc` |
   | surface `--surface` | `#dedacd` |
   | filet `--line` | `#c6c2b4` |
   | texte `--ink` | `#0b0b0c` |
   | atténué `--ink-muted` | `#5e5e5a` |
   | **accent `--accent`** | **`#a24b2b`** (au lieu de `#c6f432`) |
   | texte sur accent `--on-accent` | `#ffffff` (blanc, car le terracotta est foncé, contraste ≈ 6:1) |
   | erreur `--danger` | `#b3261e` |

3. **Polices** : celles de la référence — Bricolage Grotesque (titres), Inter (texte), JetBrains Mono (étiquettes),
   via `next/font/google`. Geist est retiré.
4. **Un seul thème** : l'interrupteur clair/sombre et le script de thème sont supprimés.
5. **Admin** : même structure et même fonctionnement ; il prend seulement les nouvelles couleurs et polices
   (via les variables partagées) et, si besoin, des retouches dans ses fichiers `.module.css`.

## Non-objectifs

- Aucun changement de schéma ni de données : contenu lu par `getProfile`, `getSkillGroups`,
  `getPublishedProjects`, `getExperiences`, `getCertifications`.
- On ne recopie pas les fichiers `src/data/` ni les textes de la référence.
- Aucune modification fonctionnelle de l'admin.

## Anti-objectifs

- Un résultat « inspiré de » au lieu d'identique.
- Des noms de clients publiés (règle existante : clients anonymes).
- Casser les liens déjà partagés (`/a-propos`, `/contact`, `/projets`).
- Du contenu invisible si une animation échoue.

## Contraintes

- Next.js 16.4 avec `cacheComponents` : lire `node_modules/next/dist/docs/` avant d'écrire le code.
- Styles en **CSS Modules** (pas de Tailwind) : chaque classe utilitaire de la référence est traduite en CSS équivalent, valeurs identiques.
- Les sections restent rendues côté serveur ; seuls les éléments animés sont des composants client.
- Pas de commits (choix du propriétaire). On part de la refonte en cours non commitée.

## Approches

1. CSS Modules + scripts maison, sans dépendance — retenue d'abord, **abandonnée** quand le propriétaire
   a demandé un rendu identique : ressorts du bouton aimanté, de l'aperçu et de la barre, et le défilement Lenis,
   ne seraient qu'approchés.
2. **CSS Modules + `motion` + `lenis`** — **retenue** : mêmes bibliothèques d'animation que la référence,
   donc mêmes courbes et ressorts au réglage près. Coût : ~40 Ko de JS et deux dépendances.
3. Tailwind comme la référence — écartée : deux systèmes de style dans un dépôt 100 % CSS Modules
   (admin compris) ; les valeurs Tailwind se traduisent à l'identique en CSS.

## Correspondance contenu référence → données du propriétaire

| Référence | Source ici |
|---|---|
| `profile.firstName/lastName` | `profile.fullName` |
| titre « Développeur **Full** Stack » | `profile.heroTitle` (repli : `profile.role`), découpé en 2 lignes ; le dernier mot dans le pavé accent |
| `tagline[0]`, `tagline[1]` | `profile.heroIntro` (1ʳᵉ phrase / reste en atténué) |
| `intro` | `profile.aboutShort` |
| `stackTicker` | `getStackSkills()` |
| `about.heading` / `paragraphs` | `profile.aboutTitle` / `profile.aboutLong` (découpé par paragraphes) |
| `about.principles` | faits du profil : basé à, délai de réponse, disponibilité |
| `about.photo` | `profile.portraitUrl` |
| `skillCategories` | `skillGroups` (nom, description, compétences) |
| `projects` (name, category, year, image, summary, problem, features, stack, demoUrl, repoUrl) | `projects` publiés : `title`, `category`, `year`, `coverUrl`, `summary`, `contextBody` (« Problème résolu »), `features`, `technologies`, `appUrl`, `sourceUrl`. La page projet garde en plus ce que la référence n'a pas (galerie, rôle, durée, résultat, « Projet suivant ») dans le même style. |
| `timeline` (expérience / formation / certification) | `experiences` (`work` / `education`) + `certifications` (lien « Vérifier ») |
| `ContactForm` + `sendContactMessage` | `ContactForm` existant et son action serveur (champs gardés), restylé comme la référence |
| `cvUrl` | `profile.resumeUrl` |

Si un champ de la référence n'a pas d'équivalent en base (ex. année), l'élément est masqué au lieu d'afficher « À renseigner ».

## Routes

- `/` : la page unique.
- `/projets/[slug]` : conservée (avec son image Open Graph), au format de la page projet de la référence.
- `/a-propos` → `/#a-propos`, `/contact` → `/#contact`, `/projets` → `/#projets` : redirections permanentes dans `next.config.ts` ;
  les dossiers de page correspondants sont supprimés. `sitemap.ts` ne garde que `/` et les projets.

## Laissé au constructeur

- Découpage en fichiers et noms des composants.
- Traduction exacte de chaque classe Tailwind en CSS (valeurs de la référence).
- Mise à jour des images Open Graph avec les nouvelles couleurs et polices.
