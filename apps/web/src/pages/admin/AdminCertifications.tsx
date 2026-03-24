import { CertificationsSection } from '../../components/admin/CertificationsSection';

export function AdminCertifications() {
  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold">Certifications</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <CertificationsSection />
      </div>
    </div>
  );
}
