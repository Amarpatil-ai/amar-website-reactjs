import { useEffect, useState } from 'react';
import {
  HeroSection,
  ValuePropositionSection,
  KeyAchievementsSection,
  AboutSection,
  LeadershipFrameworkSection,
  WhatICanDoSection,
  SkillsSection,
  EducationExperienceSection,
  RecentWorksSection,
  TestimonialsSection,
  BlogSection,
  ContactSection,
} from './sections';
import {
  profile as defaultProfile,
  serviceCards as defaultServiceCards,
  skills as defaultSkills,
  education as defaultEducation,
  experience as defaultExperience,
  projects as defaultProjects,
  projectCategories as defaultCategories,
} from '../../data/homeContent';
import { api } from '../../api/client';
import type { SkillItem, ProjectItem, TimelineEntry } from '../../data/homeContent';

interface Profile {
  fullName?: string;
  title?: string;
  bio?: string;
  location?: string;
  phone?: string;
  email?: string;
  website?: string;
  linkedIn?: string;
  github?: string;
  photoUrl?: string;
}

interface ApiExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  description?: string | null;
}

interface ApiProject {
  id: string;
  title: string;
  client?: string | null;
  period?: string | null;
  problem?: string;
  approach?: string;
  results?: string;
  technologies?: string | null;
}

function toTimelineEntry(e: ApiExperience): TimelineEntry {
  return {
    id: e.id,
    title: e.role,
    period: e.period,
    subtitle: e.company,
    description: e.description || '',
  };
}

function toProjectItem(p: ApiProject): ProjectItem {
  const techCategory = p.technologies
    ? p.technologies.split(',')[0].trim()
    : null;
  return {
    id: p.id,
    title: p.title,
    category: techCategory || p.client || 'Project',
    description: p.problem || p.approach || '',
  };
}

function toSkillItems(grouped: Record<string, string[]>): SkillItem[] {
  return Object.entries(grouped).flatMap(([, names]) =>
    names.map((name) => ({ name, percent: 85 }))
  );
}

export function HomePage() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [aboutImageUrl, setAboutImageUrl] = useState<string | null>('/about.png');
  const [serviceCards, setServiceCards] = useState(defaultServiceCards);
  const [education, setEducation] = useState<TimelineEntry[]>(defaultEducation);
  const [experience, setExperience] = useState<TimelineEntry[]>(defaultExperience);
  const [projects, setProjects] = useState<ProjectItem[]>(defaultProjects);
  const [skills, setSkills] = useState<SkillItem[]>(defaultSkills);
  const [categories, setCategories] = useState<string[]>(defaultCategories);

  useEffect(() => {
    api.get<Profile>('/api/public/profile').then((r) => {
      if (r.success && r.data && r.data.fullName) {
        setProfile((p) => ({ ...p, ...r.data }));
      }
    }).catch(() => {});

    api.get<ApiExperience[]>('/api/public/experience').then((r) => {
      if (r.success && r.data && r.data.length > 0) {
        setExperience(r.data.map(toTimelineEntry));
      }
    }).catch(() => {});

    api.get<ApiProject[]>('/api/public/projects').then((r) => {
      if (r.success && r.data && r.data.length > 0) {
        const items = r.data.map(toProjectItem);
        setProjects(items);
        const cats = ['All', ...new Set(items.map((p) => p.category).filter(Boolean))];
        setCategories(cats);
      }
    }).catch(() => {});

    api.get<Record<string, string[]>>('/api/public/skills').then((r) => {
      if (r.success && r.data && Object.keys(r.data).length > 0) {
        setSkills(toSkillItems(r.data));
      }
    }).catch(() => {});

    api.get<{ serviceCards: typeof defaultServiceCards; education: TimelineEntry[]; homePageImages?: { heroImageUrl?: string | null; aboutImageUrl?: string | null } }>('/api/public/cms').then((r) => {
      if (r.success && r.data?.homePageImages) {
        const img = r.data.homePageImages;
        if (r.data.serviceCards?.length) setServiceCards(r.data.serviceCards);
        if (r.data.education?.length) setEducation(r.data.education);
        if (img.heroImageUrl != null) setHeroImageUrl(img.heroImageUrl);
        if (img.aboutImageUrl != null) setAboutImageUrl(img.aboutImageUrl);
      } else if (r.success && r.data) {
        if (r.data.serviceCards?.length) setServiceCards(r.data.serviceCards);
        if (r.data.education?.length) setEducation(r.data.education);
      }
    }).catch(() => {});
  }, []);

  return (
    <div>
      <HeroSection
        profile={{ ...defaultProfile, ...profile }}
        heroImageUrl={heroImageUrl}
      />
      <ValuePropositionSection />
      <KeyAchievementsSection />
      <AboutSection 
        bio={profile.bio || defaultProfile.bio} 
        fullName={profile.fullName || defaultProfile.fullName} 
        aboutImageUrl={aboutImageUrl} 
      />
      <LeadershipFrameworkSection />
      <WhatICanDoSection cards={serviceCards} />
      <SkillsSection skills={skills} />
      <EducationExperienceSection education={education} experience={experience} />
      <RecentWorksSection projects={projects} categories={categories} />
      <TestimonialsSection />
      <BlogSection />
      <ContactSection
        email={profile.email || defaultProfile.email}
        phone={profile.phone || defaultProfile.phone}
        location={profile.location || defaultProfile.location}
        linkedIn={profile.linkedIn}
        github={profile.github}
      />
    </div>
  );
}
