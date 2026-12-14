import { getProfile } from "@/lib/queries";
import { initialsOf } from "@/lib/navigation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MotionProvider } from "./ui/MotionProvider";
import { ScrollProgress } from "./ui/ScrollProgress";
import { SmoothScroll } from "./ui/SmoothScroll";

/** Enveloppe du site public : lien d'évitement, progression, en-tête, contenu, pied de page. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  return (
    <MotionProvider>
    <div className="site">
      {/* Sans JavaScript, les éléments animés restent visibles. */}
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <SmoothScroll />
      <ScrollProgress />
      <Header initials={initialsOf(profile.fullName)} resumeUrl={profile.resumeUrl} />
      <main id="contenu">{children}</main>
      <Footer
        fullName={profile.fullName}
        role={profile.role}
        githubUrl={profile.githubUrl}
        linkedinUrl={profile.linkedinUrl}
      />
    </div>
    </MotionProvider>
  );
}
