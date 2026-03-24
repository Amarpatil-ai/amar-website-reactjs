import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

interface Project {
  id: string;
  title: string;
  client?: string | null;
  period?: string | null;
  problem: string;
  approach: string;
  results: string;
  technologies?: string | null;
}

const emptyForm: Partial<Project> = {
  title: '',
  client: '',
  period: '',
  problem: '',
  approach: '',
  results: '',
  technologies: '',
};

export function ProjectsSection() {
  const toast = useToast();
  const { confirm } = useConfirm();
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<Partial<Project>>(emptyForm);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    api.get<Project[]>('/api/admin/projects')
      .then((r) => { if (r.success && r.data) setItems(r.data); })
      .catch((e) => { console.error(e); toast.error(e instanceof Error ? e.message : 'Failed to load projects'); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setForm(p);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!form.title?.trim() || !form.problem?.trim() || !form.approach?.trim() || !form.results?.trim()) {
      toast.error('Title, Problem, Approach, and Results are required');
      return;
    }
    setSaving(true);
    try {
      if (!editing) {
        await api.post('/api/admin/projects', form);
        toast.success('Project added successfully');
      } else {
        await api.put(`/api/admin/projects/${editing.id}`, form);
        toast.success('Project updated successfully');
      }
      closeModal();
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ title: 'Delete Project', message: 'This project will be permanently removed. This action cannot be undone.' });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/projects/${id}`);
      toast.success('Project deleted');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading…</p>;

  return (
    <>
      {/* ── Project list ── */}
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Projects</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{items.length} project{items.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 transition"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Project
          </button>
        </div>

        {/* List */}
        {items.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-slate-200 py-12 text-center dark:border-slate-700">
            <div className="text-3xl mb-2">📁</div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No projects yet</p>
            <p className="text-xs text-slate-400 mt-1">Click "Add Project" to get started</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{p.title}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    {p.client && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium">Client:</span> {p.client}
                      </span>
                    )}
                    {p.period && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium">Period:</span> {p.period}
                      </span>
                    )}
                    {p.technologies && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                        <span className="font-medium">Tech:</span> {p.technologies}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-100 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition dark:border-red-900/40 dark:bg-slate-700 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Modal ── */}
      <AnimatePresence>
        {showModal && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />

            {/* Modal panel */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                key="modal"
                className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl dark:bg-slate-800"
                initial={{ opacity: 0, scale: 0.95, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 16 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {/* Modal header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
                      <svg className="h-5 w-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {editing ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        )}
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        {editing ? 'Edit Project' : 'Add New Project'}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {editing ? `Editing "${editing.title}"` : 'Fill in the details below'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeModal}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition dark:hover:bg-slate-700 dark:hover:text-slate-300"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Modal body */}
                <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
                  <div className="space-y-4">

                    {/* Row 1: Title + Client */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          ref={firstInputRef}
                          placeholder="e.g. E-Commerce Platform Redesign"
                          value={form.title ?? ''}
                          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">Client</label>
                        <input
                          placeholder="e.g. Acme Corp"
                          value={form.client ?? ''}
                          onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    {/* Row 2: Period + Technologies */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">Period</label>
                        <input
                          placeholder="e.g. Jan 2024 – Jun 2024"
                          value={form.period ?? ''}
                          onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">Technologies</label>
                        <input
                          placeholder="e.g. React, Node.js, PostgreSQL"
                          value={form.technologies ?? ''}
                          onChange={(e) => setForm((f) => ({ ...f, technologies: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    {/* Problem */}
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Problem <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        placeholder="Describe the challenge or business problem…"
                        value={form.problem ?? ''}
                        onChange={(e) => setForm((f) => ({ ...f, problem: e.target.value }))}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                      />
                    </div>

                    {/* Approach */}
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Approach <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        placeholder="Describe your strategy, methodology, or solution…"
                        value={form.approach ?? ''}
                        onChange={(e) => setForm((f) => ({ ...f, approach: e.target.value }))}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                      />
                    </div>

                    {/* Results */}
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Results <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        placeholder="Outcomes, metrics, or impact achieved…"
                        value={form.results ?? ''}
                        onChange={(e) => setForm((f) => ({ ...f, results: e.target.value }))}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Modal footer */}
                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 dark:border-slate-700">
                  <p className="text-xs text-slate-400">
                    <span className="text-red-500">*</span> Required fields
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={closeModal}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition"
                    >
                      {saving ? (
                        <>
                          <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Saving…
                        </>
                      ) : (
                        editing ? 'Update Project' : 'Add Project'
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
