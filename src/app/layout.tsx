import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/globals.css";
import { env } from "@/lib/env";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const description =
  "Archange YEBOUET, développeur web et mobile à Abidjan. Des applications faciles à utiliser et à maintenir.";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: "Archange YEBOUET - Développeur web et mobile",
    template: "%s · Archange YEBOUET",
  },
  description,
  applicationName: "Archange YEBOUET",
  authors: [{ name: "Archange YEBOUET" }],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Archange YEBOUET",
    title: "Archange YEBOUET — Développeur web et mobile",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#e9e6dc",
};

/*
 * Filet de sécurité des animations : si le JavaScript de la page n'a pas pris la main
 * au bout de 3 s (réseau lent, fichier bloqué), on affiche le contenu sans animation
 * (règle `.reveal-fallback` dans globals.css). MotionProvider pose `hydrated` sinon.
 */
const revealFallbackScript = `setTimeout(function(){var d=document.documentElement;if(!d.classList.contains("hydrated"))d.classList.add("reveal-fallback")},3000);`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealFallbackScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
