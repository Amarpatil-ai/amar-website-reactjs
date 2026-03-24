export interface ServiceCard {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface SkillItem {
  name: string;
  percent: number;
}

export interface TimelineEntry {
  id: string;
  title: string;
  period: string;
  subtitle: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  imageUrl?: string;
  description?: string;
}

export const profile = {
  fullName: 'Amar Patil',
  title: 'Project Manager / Program Manager',
  tagline: 'Outcome-driven delivery, stakeholder management, agile execution',
  bio: 'I am Amar Patil with 7+ years of experience in project and program management. I specialize in delivering cross-functional projects on time, managing stakeholders, and driving agile execution. I have led teams of 8–15, managed budgets up to $2M+, and reduced cycle time by 18% across multiple initiatives.',
  location: 'Pune, India',
  phone: '+91 98765 43210',
  email: 'amar@example.com',
  website: 'https://amarpatil.com',
  linkedIn: 'https://www.linkedin.com/in/amar-patil-1a285a172/',
  github: 'https://github.com/amarpatil008008',
  twitter: '',
  photoUrl: '',
};

export const serviceCards: ServiceCard[] = [
  {
    id: '1',
    icon: 'delivery',
    title: 'Delivery',
    description: 'Delivered 12+ cross-functional projects on schedule. Reduced cycle time by 18% through process optimization and agile adoption.',
  },
  {
    id: '2',
    icon: 'stakeholder',
    title: 'Stakeholder Management',
    description: 'Aligned 20+ stakeholders across engineering, product, and business. Built trust through transparent communication and regular updates.',
  },
  {
    id: '3',
    icon: 'risk',
    title: 'Risk & Planning',
    description: 'Proactive RAID management and roadmap planning. Maintained 95%+ project delivery predictability with clear milestones.',
  },
  {
    id: '4',
    icon: 'execution',
    title: 'Agile Execution',
    description: 'Led Scrum and Kanban teams of 8–15. Implemented OKRs and sprint rituals that improved team velocity by 22%.',
  },
];

export const skills: SkillItem[] = [
  { name: 'Agile / Scrum', percent: 92 },
  { name: 'Stakeholder Mgmt', percent: 88 },
  { name: 'Jira / Confluence', percent: 90 },
  { name: 'Risk Management', percent: 85 },
  { name: 'Roadmaps', percent: 87 },
  { name: 'Cross-functional', percent: 91 },
  { name: 'Power BI / Excel', percent: 80 },
  { name: 'Leadership', percent: 89 },
];

export const education: TimelineEntry[] = [
  { id: 'e1', title: 'MBA - Operations', period: '2015', subtitle: 'Management Degree', description: 'Specialized in operations and project management. Graduated with distinction.' },
  { id: 'e2', title: 'B.E. - Computer Science', period: '2012', subtitle: 'Engineering Degree', description: 'Core foundation in software and systems. Active in technical clubs.' },
];

export const experience: TimelineEntry[] = [
  { id: 'x1', title: 'Senior Program Manager', period: '2021 - Present', subtitle: 'Tech Company', description: 'Leading 3 agile teams. Delivered 6 major releases on schedule. Reduced cycle time by 18%.' },
  { id: 'x2', title: 'Project Manager', period: '2018 - 2021', subtitle: 'Product Organization', description: 'Managed $1.5M budget. Aligned 15+ stakeholders. Improved delivery predictability to 95%.' },
  { id: 'x3', title: 'Associate PM', period: '2016 - 2018', subtitle: 'Startup', description: 'Supported 8+ projects. Introduced Jira and Confluence. Led sprint ceremonies.' },
];

export const projects: ProjectItem[] = [
  {
    id: 'p1',
    title: 'Platform Modernization',
    category: 'Next.js',
    description: 'Led migration to microservices. 22% velocity improvement.',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80',
  },
  {
    id: 'p2',
    title: 'Stakeholder Portal',
    category: 'React.js',
    description: 'Built self-service portal. 40% reduction in support tickets.',
    imageUrl: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&q=80',
  },
  {
    id: 'p3',
    title: 'Release Pipeline',
    category: 'Node.js',
    description: 'Automated CI/CD. 50% faster releases.',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80',
  },
  {
    id: 'p4',
    title: 'Budget Dashboard',
    category: 'React.js',
    description: 'Real-time Power BI dashboards for $2M portfolio.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80',
  },
  {
    id: 'p5',
    title: 'Content & Blog',
    category: 'WordPress',
    description: 'Rolled out content platform. 95% adoption.',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80',
  },
  {
    id: 'p6',
    title: 'Marketing Site',
    category: 'HTML',
    description: 'Implemented landing pages and RAID tracking.',
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80',
  },
];

export const projectCategories = ['All', 'HTML', 'WordPress', 'React.js', 'Next.js', 'Node.js'];
