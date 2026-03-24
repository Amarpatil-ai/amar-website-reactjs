import { CmsSection } from '../../components/admin/CmsSection';

export function AdminCms() {
  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-bold">Website CMS</h1>
      <p className="mb-6 text-sm text-slate-500">
        Edit service cards and education shown on the home page.
      </p>
      <CmsSection />
    </div>
  );
}
