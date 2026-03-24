import type { ResumeSchema } from '@pm-portfolio/shared';
import { ModernTemplate } from './ModernTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { ExecutiveTemplate } from './ExecutiveTemplate';
import { SidebarDarkTemplate } from './SidebarDarkTemplate';
import { GradientTemplate } from './GradientTemplate';

const templates = {
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  executive: ExecutiveTemplate,
  sidebardark: SidebarDarkTemplate,
  gradient: GradientTemplate,
};

interface Profile {
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedIn?: string;
  photoUrl?: string | null;
}

interface Props {
  data: ResumeSchema;
  templateKey?: string;
  profile?: Profile | null;
}

export function ResumeView({ data, templateKey = 'gradient', profile }: Props) {
  const key = (templateKey ?? 'gradient').toLowerCase();
  const Template = templates[key as keyof typeof templates] ?? GradientTemplate;
  return <Template data={data} profile={profile} />;
}
