# Portfolio une seule page (copie conforme de la référence) — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformer le site public en une page unique visuellement identique à la référence `C:\Users\Terebei\Desktop\Teams\portfolio18\portfolio`, accent terracotta, contenu lu en base.

**Architecture:** Sections serveur (CSS Modules) qui lisent la base via `src/lib/queries.ts` ; petits composants client pour les animations (`motion`, `lenis`). Page projet conservée, anciennes routes redirigées vers des ancres. L'admin ne change que par les variables partagées.

**Tech Stack:** Next.js 16.4 (App Router, `cacheComponents`), React 19.3, CSS Modules, `motion` (import `motion/react`), `lenis`, `next/font/google`.

**Spec:** `docs/superpowers/specs/2026-12-03-one-page-design.md`

## Global Constraints

- Référence visuelle = code source de `C:\Users\Terebei\Desktop\Teams\portfolio18\portfolio\src`. Chaque composant est **traduit classe par classe** de Tailwind vers CSS Modules, avec les mêmes valeurs (Tailwind v4 : `1` = 0.25rem, `max-w-7xl` = 80rem, `md` = 48rem, `lg` = 64rem, `rounded-full`, `tracking-[0.2em]`, etc.).
- Couleurs exactes : `--bg #e9e6dc`, `--surface #dedacd`, `--line #c6c2b4`, `--ink #0b0b0c`, `--ink-muted #5e5e5a`, `--accent #a24b2b`, `--on-accent #ffffff`, `--danger #b3261e`. Aucune autre couleur n'est introduite.
- Polices : Bricolage Grotesque (`--font-display`, poids 300–800, axe `opsz`), Inter (`--font-sans`, 400/500/600), JetBrains Mono (`--font-mono`, 400/500).
- Rampe d'animation : `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-out-expo`).
- Un seul thème : aucun `data-theme`, aucun cookie `theme`.
- Clients jamais nommés (contenu = base, déjà anonymisée).
- Avant d'écrire du code Next : lire le guide concerné dans `node_modules/next/dist/docs/` (redirections : `01-app/02-guides/redirecting.md` ; polices : `01-app/01-getting-started/13-fonts.md`).
- **Pas de commit** (choix du propriétaire) : chaque tâche se termine par la vérification, pas par `git commit`.
- Pas d'outil de test dans le dépôt : la vérification d'une tâche = `npx tsc --noEmit` + `npm run lint` sans erreur, puis contrôle visuel dans `npm run dev` à 1440 px et 375 px, côte à côte avec la référence (`npm run dev` dans le dossier de la référence).
- Tout composant animé respecte `prefers-reduced-motion` (pas d'animation, contenu visible immédiatement).

## Review Focus

- Navigateur sans JS ou JS lent : le contenu des sections (Reveal, MaskedText) doit rester visible — vérifier en désactivant JS dans le navigateur (Task 2).
- Projet sans couverture, sans année, sans lien : la ligne, l'aperçu et la fenêtre s'affichent sans trou ni « undefined » (Task 6).
- Anciens liens `/a-propos`, `/contact`, `/projets` : arrivent sur la bonne section (Task 8, `curl -I`).
- Clavier : menu mobile, fenêtre projet (Échap, focus piégé et rendu), formulaire — tout utilisable sans souris (Tasks 3, 6, 7).
- Écran tactile : pas d'aperçu au curseur ni d'effet aimanté sur pointeur grossier (Tasks 2, 6).

---

### Task 1: Fondations — dépendances, tokens, polices, suppression du thème

**Files:**
- Modify: `package.json` (via `npm install motion lenis`)
- Modify: `src/styles/tokens.css`, `src/styles/globals.css`, `src/app/layout.tsx`
- Delete: `src/components/site/ThemeToggle.tsx`, `src/components/site/ThemeToggle.module.css`

**Interfaces:**
- Produces: variables CSS `--bg --surface --line --ink --ink-muted --accent --on-accent --danger --font-display --font-sans --font-mono --ease-out-expo` ; garde aussi les anciens noms encore utilisés par l'admin (`--surface-raised`, `--line-strong`, `--ink-subtle`, `--accent-soft`, `--focus-ring`, `--warning`, `--shadow-raised`, espacements, rayons, durées) en les dérivant de la nouvelle palette. Classe `.container` = `max-width: 80rem; margin-inline: auto; padding-inline: 1.5rem` (2.5rem dès 48rem). Classes globales `.bg-grid`, `.link-underline`, `.marquee`, `.marquee-track` copiées de `global.css` de la référence.

- [ ] **Step 1:** `npm install motion lenis` — Expected : les deux apparaissent dans `dependencies`.
- [ ] **Step 2:** Réécrire `tokens.css` : un seul bloc `:root` avec les valeurs des Global Constraints ; supprimer le bloc `[data-theme="dark"]`. Polices : `--font-display: var(--font-bricolage), ui-sans-serif, system-ui, sans-serif` ; idem Inter / JetBrains Mono.
- [ ] **Step 3:** `layout.tsx` : charger `Bricolage_Grotesque` (`axes: ["opsz"]`), `Inter`, `JetBrains_Mono` depuis `next/font/google` avec `variable: "--font-bricolage" | "--font-inter" | "--font-jetbrains"` ; retirer `geist`, `themeScript`, `data-theme`, `suppressHydrationWarning` ; `viewport.colorScheme = "light"`. `npm uninstall geist`.
- [ ] **Step 4:** `globals.css` : base de la référence (`color-scheme: light`, `overflow-x: clip`, `::selection` accent/on-accent, `:focus-visible` 2px `--ink` offset 4px radius 4px) + classes globales listées ci-dessus + bloc `prefers-reduced-motion`. Supprimer toute règle `[data-theme=...]`.
- [ ] **Step 5:** Supprimer `ThemeToggle.*` et sa référence dans `Header.tsx` (le Header est refait en Task 3 ; ici on retire juste l'import pour que ça compile).
- [ ] **Step 6:** `npx tsc --noEmit && npm run lint` — Expected : aucune erreur. `npm run dev` : fond `#e9e6dc`, polices chargées (onglet Réseau).

### Task 2: Briques d'animation et d'interface

**Files:** (tout dans `src/components/site/ui/`, chaque composant avec son `.module.css`)
- Create: `Reveal.tsx`, `MaskedText.tsx`, `Marquee.tsx`, `ScrollProgress.tsx`, `SmoothScroll.tsx`, `Magnetic.tsx`, `SectionHeading.tsx`, `src/hooks/useActiveSection.ts`, `src/hooks/useFinePointer.ts`
- Modify: `src/components/site/Button.tsx`, `Button.module.css`

**Interfaces:**
- Produces:
  - `Reveal({ children, delay?: number, className?: string })` — client ; même comportement que la référence (opacity 0→1, y 24→0, 0.8 s, `once`, marge `-10% 0px`).
  - `MaskedText({ lines: React.ReactNode[], as?: "h1"|"h2"|"p", className?: string, delay?: number })` — client ; 0.9 s, décalage 0.09 s par ligne.
  - `Marquee({ items: string[] })` — serveur ; liste dupliquée, `aria-label="Technologies"`.
  - `ScrollProgress()` — client ; barre 2px `--ink`, ressort `stiffness 120, damping 30`.
  - `SmoothScroll()` — client, rend `null` ; Lenis `{ anchors: true }` sauf réduction d'animations.
  - `Magnetic({ children })` — client ; effet aimanté 0.25, ressort `220/18`, `whileTap scale .96`, désactivé si pointeur grossier ou réduction d'animations.
  - `SectionHeading({ index: string, label: string, title: React.ReactNode, id?: string })` — serveur ; `id` posé sur le `<h2>` pour `aria-labelledby`.
  - `useActiveSection(ids: string[]): string | null`, `useFinePointer(): boolean` — copiés de la référence.
  - `Button` : API actuelle conservée (l'admin l'utilise) ; nouvelles variantes `"primary"` (accent → `--ink`/`--bg` au survol) et `"ghost"` (filet `--line` → `--ink`) au style de la référence (pilule, `px 1.75rem py 1rem`, 0.875rem/500, flèche `→` qui glisse de 0.25rem au survol, prop `icon?: string` pour remplacer la flèche). Les anciennes variantes restent et prennent le style pilule.

- [ ] **Step 1:** Créer les composants ci-dessus en traduisant les fichiers homonymes de la référence (`components/ui/*`, `hooks/*`).
- [ ] **Step 2:** Contenu visible sans JS : `Reveal`/`MaskedText` ne masquent qu'après hydratation (`initial` calculé côté client — ex. `useReducedMotion` + état `mounted`, ou `initial={false}` au rendu serveur). Vérif : désactiver JS → texte visible.
- [ ] **Step 3:** `npx tsc --noEmit && npm run lint` — Expected : aucune erreur.

### Task 3: En-tête, pied de page, layout du site

**Files:**
- Modify: `src/components/site/Header.tsx` (+ css), `Footer.tsx` (+ css), `src/app/(site)/layout.tsx`, `src/app/not-found.tsx`
- Create: `src/lib/navigation.ts`
- Delete si plus utilisé : `Logo.tsx`/css (vérifier `src/lib/og.tsx` qui importe `LOGO_TEXT`, pas le composant)

**Interfaces:**
- Produces: `NAVIGATION = [{ href: "#a-propos", label: "À propos" }, { href: "#competences", label: "Compétences" }, { href: "#projets", label: "Projets" }, { href: "#parcours", label: "Parcours" }, { href: "#contact", label: "Contact" }] as const` ; helper `toHref(hash, pathname)` → `hash` sur `/`, `/${hash}` ailleurs.
- `Header({ initials: string, resumeUrl: string | null })` — client ; traduction de `layout/Header.tsx` (fixe, transparent, initiales + point accent, nav soulignée + `aria-current`, bouton « CV ↓ », menu mobile plein écran avec fondu, Échap ferme, focus rendu au bouton).
- `Footer({ fullName, role, githubUrl, linkedinUrl })` — serveur ; traduction de `layout/Footer.tsx`.
- Layout : lien d'évitement « Aller au contenu », `<ScrollProgress/>`, `<SmoothScroll/>`, `<Header/>`, `<main id="contenu">`, `<Footer/>`. Initiales = premières lettres des deux premiers mots de `profile.fullName`.

- [ ] **Step 1:** Implémenter les fichiers ci-dessus.
- [ ] **Step 2:** Vérif clavier : Tab jusqu'au menu mobile à 375 px, Entrée ouvre, Échap ferme, focus revient sur « Menu ».
- [ ] **Step 3:** `npx tsc --noEmit && npm run lint` — Expected : aucune erreur.

### Task 4: Sections Hero et À propos

**Files:**
- Create: `src/components/site/sections/Hero.tsx` (+ css, + `HeroMotion.tsx` client pour parallaxe/fondus), `About.tsx` (+ css)
- Create: `src/lib/text.ts`

**Interfaces:**
- Produces dans `src/lib/text.ts` :
  - `splitHeroTitle(title: string): { first: string; rest: string; highlight: string }` — dernier mot = `highlight`, mots précédents répartis : 1ʳᵉ ligne = premier mot, 2ᵉ ligne = reste + `highlight`.
  - `splitLead(text: string): [string, string]` — 1ʳᵉ phrase / reste (reste vide si une seule phrase).
  - `paragraphs(text: string): string[]` — découpe sur lignes vides, ignore les vides.
- `Hero({ profile, stack: string[] })` — titre `profile.heroTitle || profile.role` ; ligne mono `fullName / Portfolio ${année courante}` ; accroche `splitLead(profile.heroIntro)` ; intro `profile.aboutShort` ; boutons « Découvrir mes projets » (`#projets`), « Me contacter » (`#contact`, ghost), « Télécharger mon CV » (si `resumeUrl`, ghost, icône `↓`) ; `Marquee items={stack}` (masqué si vide). `id="top"`.
- `About({ profile })` — `SectionHeading index="01" label="À propos" title={profile.aboutTitle}` ; `paragraphs(profile.aboutLong)` ; principes = `[{title:"Basé à", text:`${city}, ${country}`}, {title:"Réponse", text:`Sous ${responseTime}`}, available && {title:"Disponibilité", text: availableFrom ? `À partir de ${availableFrom}` : "Ouvert aux missions"}]` ; figure 4/5 = `Portrait` existant (`next/image`) sinon pavé `--surface` avec initiales ; pastille accent. `id="a-propos"`.

- [ ] **Step 1:** Implémenter `text.ts` puis vérifier à la main dans `node -e` (ou un script `tsx`) : `splitHeroTitle("Développeur web et mobile")` → `{ first: "Développeur", rest: "web et", highlight: "mobile" }` ; `splitHeroTitle("Développeur")` → `{ first: "", rest: "", highlight: "Développeur" }` ; `splitLead("A. B. C.")` → `["A.", "B. C."]`.
- [ ] **Step 2:** Implémenter `Hero` et `About` (traduction de `sections/Hero.tsx`, `sections/About.tsx`).
- [ ] **Step 3:** `npx tsc --noEmit && npm run lint`, puis comparaison visuelle 1440/375 avec la référence.

### Task 5: Sections Compétences et Parcours

**Files:**
- Create: `src/components/site/sections/Skills.tsx` (+ css), `Timeline.tsx` (+ css)

**Interfaces:**
- `Skills({ groups: Awaited<ReturnType<typeof getSkillGroups>> })` — `index="02"`, titre « Une pile complète, de la base à l'interface. », une ligne par groupe (`name`, `description`, `skills[].name`) ; barre accent au survol ; `id="competences"`. Masquée si aucun groupe.
- `Timeline({ experiences, certifications })` — `index="04"`, titre « Expériences, formations et certifications. » ; groupes « Expériences » (`kind="work"`), « Formations » (`kind="education"`), « Certifications » ; un groupe vide est omis (pas de « à renseigner ») ; item = `period` en mono, `title` en grand, `description` ; certification = `issuedAt`, `name`, `issuer`, `N° credentialId`, lien « Vérifier ↗ » si `credentialUrl`. `id="parcours"`.

- [ ] **Step 1:** Implémenter (traduction de `sections/Skills.tsx`, `sections/Timeline.tsx`).
- [ ] **Step 2:** `npx tsc --noEmit && npm run lint`, comparaison visuelle.

### Task 6: Projets — liste, aperçu, fenêtre, détail

**Files:**
- Create: `src/components/site/projects/ProjectList.tsx` (client, + css), `ProjectModal.tsx` (client, + css), `ProjectDetail.tsx` (+ css), `ProjectPreview.tsx`
- Create: `src/components/site/sections/Projects.tsx`
- Modify: `src/lib/types.ts`

**Interfaces:**
- Produces dans `types.ts` : `ListProject = { slug, number, title, category, year: number | null, summary, contextBody: string | null, features: ProjectFeature[], technologies: string[], coverUrl: string | null, appUrl: string | null, sourceUrl: string | null }` et `toListProject(p: PublishedProject): ListProject` (remplace `CardProject`/`toCardProject`).
- `Projects({ projects: ListProject[] })` — `index="03"`, titre « Une sélection de projets, de la conception au déploiement. », `id="projets"`.
- `ProjectList` : traduction de `features/projects/ProjectList.tsx` (lignes, atténuation 40 %, aperçu 20rem×14rem qui suit le curseur via ressort `200/25`, seulement si `useFinePointer()` et pas de réduction ; clic → `ProjectModal`).
- `ProjectModal` : traduction de `ProjectModal.tsx` (Échap, focus piégé, scroll bloqué + `data-lenis-prevent`, lien « Page complète → » vers `/projets/${slug}`, focus rendu à la ligne).
- `ProjectDetail({ project: ListProject, headingId: string, headingAs?: "h1"|"h2" })` : traduction de `ProjectDetail.tsx` ; image = `ProjectCover` existant (couverture générée si `coverUrl` nul) ; « Problème résolu » = `contextBody` ; « Fonctionnalités » = `features[].title` ; « Technologies » ; boutons « Voir l'app » (`appUrl`) / « Code sur GitHub » (`sourceUrl`). Tout bloc vide est **omis** (pas de « À renseigner »).
- `ProjectPreview` : couverture, sinon pavé accent + titre en `--on-accent`.

- [ ] **Step 1:** Vérifier le type `ProjectFeature` dans `src/db/schema.ts` et l'utiliser tel quel.
- [ ] **Step 2:** Implémenter les fichiers.
- [ ] **Step 3:** Cas limites à contrôler dans le navigateur : projet sans couverture (aperçu = pavé accent), sans année (pas de séparateur orphelin), sans aucun lien (pas de zone vide). Clavier : Tab sur une ligne, Entrée ouvre, Tab reste dans la fenêtre, Échap ferme, focus revient sur la ligne.
- [ ] **Step 4:** `npx tsc --noEmit && npm run lint`.

### Task 7: Section Contact et formulaire

**Files:**
- Create: `src/components/site/sections/Contact.tsx` (+ css)
- Modify: `src/components/site/ContactForm.tsx`, `ContactForm.module.css`

**Interfaces:**
- `Contact({ profile })` — `index="05"`, titre « Un projet, une question ? Parlons-en. », `id="contact"` ; liens Email / LinkedIn / GitHub / CV (filtrés si vides) au style de la référence ; `ContactForm` à droite.
- `ContactForm` : logique, champs, sujet, pot de miel et action serveur **inchangés** ; seul le style suit `features/contact/Field.tsx` (libellé mono, champ à filet bas, `border-color: --ink` au focus, `--danger` en erreur, bouton primaire). Le bouton « Voir les projets » de l'état succès pointe vers `#projets`.

- [ ] **Step 1:** Implémenter.
- [ ] **Step 2:** Envoyer un message de test en local → état succès affiché ; envoyer vide → erreurs et focus sur le premier champ.
- [ ] **Step 3:** `npx tsc --noEmit && npm run lint`.

### Task 8: Assemblage de la page, redirections, nettoyage

**Files:**
- Modify: `src/app/(site)/page.tsx`, `page.module.css`, `next.config.ts`, `src/app/sitemap.ts`
- Delete: `src/app/(site)/a-propos/`, `src/app/(site)/contact/`, `src/app/(site)/projets/page.tsx` + `page.module.css`, et les composants devenus inutilisés : `HomeProjects`, `ProjectsBrowser`, `ProjectFilters`, `ProjectCard`, `CtaBand`, `Tag` (si plus importé), `PageIntro.module.css`
- Modify: tout lien restant vers `/a-propos`, `/contact`, `/projets` (vérifier par `grep -rn '"/a-propos"\|"/contact"\|"/projets"' src`)

**Interfaces:**
- `HomePage` : `Promise.all([getProfile(), getStackSkills(), getSkillGroups(), getPublishedProjects(), getExperiences(), getCertifications()])` puis `<Hero/> <About/> <Skills/> <Projects/> <Timeline/> <Contact/>` ; `metadata.alternates.canonical = "/"`.
- `next.config.ts` : `redirects()` → `/a-propos` → `/#a-propos`, `/contact` → `/#contact`, `/projets` → `/#projets`, tous `permanent: true`.
- `sitemap.ts` : `/` + une entrée par projet.

- [ ] **Step 1:** Implémenter, supprimer, corriger les liens.
- [ ] **Step 2:** `npm run build` — Expected : build réussi, aucune route `/a-propos` ni `/contact` listée.
- [ ] **Step 3:** `npm start` puis `curl -sI http://localhost:3000/contact` — Expected : `308` et `location: /#contact` (idem pour les deux autres).

### Task 9: Page projet, 404, images de partage

**Files:**
- Modify: `src/app/(site)/projets/[slug]/page.tsx` (+ css), `src/components/site/NotFoundContent.tsx` (+ css), `src/app/(site)/not-found.tsx`, `src/lib/og.tsx`, `src/app/opengraph-image.tsx`, `src/app/(site)/projets/[slug]/opengraph-image.tsx`
- Delete si plus utilisés : `ProjectFacts`, `ProjectSection`

**Interfaces:**
- Consumes: `ProjectDetail` (Task 6), `toListProject`.
- Page projet = traduction de `pages/ProjectPage.tsx` : conteneur `max-width 64rem`, `padding-top 8rem`, lien « ← Retour aux projets » vers `/#projets`, `ProjectDetail headingAs="h1"`. En plus, à la suite et dans le même style : galerie (`gallery`, cadres `rounded 1rem`), rôle/durée/résultat s'ils existent, puis « Projet suivant » en grande ligne bordée. `generateStaticParams`, `generateMetadata`, `instant = false` conservés.
- 404 = traduction de `pages/NotFoundPage.tsx`.
- OG : fond `#e9e6dc`, texte `#0b0b0c`, accent `#a24b2b` ; garder la police par défaut si charger Bricolage dans `ImageResponse` complique.

- [ ] **Step 1:** Implémenter.
- [ ] **Step 2:** `npm run build` ; ouvrir `/projets/<slug-existant>`, `/projets/inexistant` (404 stylée), `/opengraph-image`.

### Task 10: Admin aux nouvelles couleurs et polices

**Files:**
- Modify (CSS seulement) : `src/components/admin/admin.module.css`, `inputs.module.css`, `Sidebar.module.css`, `LoginForm.module.css`, `src/app/admin/(app)/layout.module.css`, `src/app/admin/login/page.module.css`

**Interfaces:**
- Aucune modification de `.tsx` dans l'admin. Titres en `--font-display`, boutons en pilule (hérités de `Button`), champs au filet `--line` → `--ink` au focus. Remplacer toute couleur codée en dur par une variable.

- [ ] **Step 1:** `grep -rn "#[0-9a-fA-F]\{3,6\}\|data-theme" src/components/admin src/app/admin` — corriger chaque résultat.
- [ ] **Step 2:** Parcourir `/admin/login`, `/admin`, `/admin/projets`, un formulaire projet, `/admin/messages` : lisibles, contrastes corrects, rien de cassé.
- [ ] **Step 3:** `npx tsc --noEmit && npm run lint && npm run build`.

### Task 11: Vérification finale

- [ ] **Step 1:** `npm run build` — Expected : succès.
- [ ] **Step 2:** Comparaison côte à côte avec la référence, à 1440 px et 375 px, section par section : seule différence attendue = accent terracotta et contenu.
- [ ] **Step 3:** Parcours des 5 points de la Review Focus.
- [ ] **Step 4:** Navigateur en « réduire les animations » : aucune animation, tout visible.
