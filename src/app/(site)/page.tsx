import type { Metadata } from "next";
import { About } from "@/components/site/sections/About";
import { Contact } from "@/components/site/sections/Contact";
import { Hero } from "@/components/site/sections/Hero";
import { Projects } from "@/components/site/sections/Projects";
import { Skills } from "@/components/site/sections/Skills";
import { Timeline } from "@/components/site/sections/Timeline";
import {
  getCertifications,
  getExperiences,
  getProfile,
  getPublishedProjects,
  getSkillGroups,
  getStackSkills,
} from "@/lib/queries";
import { withPeriod } from "@/lib/text";
import { toListProject } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [profile, stack, groups, projects, experiences, certifications] = await Promise.all([
    getProfile(),
    getStackSkills(),
    getSkillGroups(),
    getPublishedProjects(),
    getExperiences(),
    getCertifications(),
  ]);

  const principles = [
    { title: "Basé à", text: `${profile.city}, ${profile.country}` },
    { title: "Réponse", text: `Sous ${profile.responseTime}` },
    ...(profile.available
      ? [
          {
            title: "Disponibilité",
            text: profile.availableFrom ? `À partir de ${profile.availableFrom}` : "Ouvert aux missions",
          },
        ]
      : []),
  ];

  return (
    <>
      <Hero
        role={profile.role}
        tagline={[withPeriod(profile.heroTitle), profile.heroIntro]}
        resumeUrl={profile.resumeUrl}
        stack={stack}
      />
      <About
        title={profile.aboutTitle}
        text={profile.aboutLong}
        principles={principles}
        portraitUrl={profile.portraitUrl}
        fullName={profile.fullName}
      />
      {groups.length > 0 && <Skills groups={groups} />}
      {projects.length > 0 && <Projects projects={projects.map(toListProject)} />}
      {(experiences.length > 0 || certifications.length > 0) && (
        <Timeline experiences={experiences} certifications={certifications} />
      )}
      <Contact
        email={profile.email}
        githubUrl={profile.githubUrl}
        linkedinUrl={profile.linkedinUrl}
        resumeUrl={profile.resumeUrl}
        responseTime={profile.responseTime}
      />
    </>
  );
}
