import { ResumeBuilderSection } from '../../components/admin/ResumeBuilderSection';

export function AdminResumes() {
  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-bold">Resumes</h1>
      <p className="mb-6 text-sm text-slate-500">
        Build resume versions, choose templates, and set the active resume for your public page.
      </p>
      <ResumeBuilderSection />
    </div>
  );
}
