import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProfileSection } from '../../components/admin/ProfileSection';
import { ExperienceSection } from '../../components/admin/ExperienceSection';
import { ProjectsSection } from '../../components/admin/ProjectsSection';
import { SkillsSection } from '../../components/admin/SkillsSection';
import { CertificationsSection } from '../../components/admin/CertificationsSection';
import { ResumeBuilderSection } from '../../components/admin/ResumeBuilderSection';

type SubTab = 'profile' | 'experience' | 'projects' | 'skills' | 'certifications' | 'resume';

const subTabs: { id: SubTab; label: string }[] = [
  { id: 'profile', label: 'Profile Details' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'resume', label: 'Resume Builder' },
];

export function AdminProfile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') as SubTab | null;
  const [activeTab, setActiveTab] = useState<SubTab>(
    tabParam && subTabs.some((t) => t.id === tabParam) ? tabParam : 'profile'
  );

  useEffect(() => {
    if (tabParam && subTabs.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab: SubTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold">Profile</h1>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-700">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.id
                ? 'bg-gradient-accent text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        {activeTab === 'profile' && <ProfileSection />}
        {activeTab === 'experience' && <ExperienceSection />}
        {activeTab === 'projects' && <ProjectsSection />}
        {activeTab === 'skills' && <SkillsSection />}
        {activeTab === 'certifications' && <CertificationsSection />}
        {activeTab === 'resume' && <ResumeBuilderSection />}
      </div>
    </div>
  );
}
