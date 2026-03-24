import { SkillsSection } from '../../components/admin/SkillsSection';

export function AdminSkills() {
  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold">Skills</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <SkillsSection />
      </div>
    </div>
  );
}
