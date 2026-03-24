/**
 * ResumeSchema - shared type for resume content stored as JSON
 * Used by both API (storage) and web (templates)
 */

export interface ResumeBullet {
  text: string;
  metric?: string;
}

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  bullets: ResumeBullet[];
}

export interface ResumeSkillGroup {
  id: string;
  name: string;
  items: string[];
}

export interface ResumeEducation {
  degree: string;
  institution: string;
  year?: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  url?: string;
}

export interface ResumeSchema {
  summary: string;
  experience: ResumeExperience[];
  skills: ResumeSkillGroup[];
  education: ResumeEducation[];
  certifications: ResumeCertification[];
}
