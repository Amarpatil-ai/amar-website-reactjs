import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

interface Skill {
  id: string;
  group: string;
  name: string;
  showOnFrontend: boolean;
}

const GROUPS = ['Delivery', 'Agile', 'Stakeholder', 'Tools'];
const emptyForm: Partial<Skill> = { group: 'Delivery', name: '' };

export function SkillsSection() {
  const toast = useToast();
  const { confirm } = useConfirm();
  const [items, setItems] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState<Partial<Skill>>(emptyForm);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    api.get<Skill[]>('/api/admin/skills')
      .then((r) => { if (r.success && r.data) setItems(r.data); })
      .catch((e) => { console.error(e); toast.error(e instanceof Error ? e.message : 'Failed to load skills'); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
    setTimeout(() => nameInputRef.current?.focus(), 80);
  };

  const openEdit = (skill: Skill) => {
    setEditing(skill);
    setForm(skill);
    setShowModal(true);
    setTimeout(() => nameInputRef.current?.focus(), 80);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!form.name?.trim()) {
      toast.error('Skill name is required');
      return;
    }
    setSaving(true);
    try {
      if (!editing) {
        await api.post('/api/admin/skills', { ...form, showOnFrontend: form.showOnFrontend ?? true });
        toast.success('Skill added successfully');
      } else {
        await api.put(`/api/admin/skills/${editing.id}`, form);
        toast.success('Skill updated successfully');
      }
      closeModal();
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const toggleShowOnFrontend = async (skill: Skill) => {
    try {
      await api.put(`/api/admin/skills/${skill.id}`, { showOnFrontend: !skill.showOnFrontend });
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ title: 'Delete Skill', message: 'This skill will be permanently removed. This action cannot be undone.' });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/skills/${id}`);
      toast.success('Skill deleted');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Skills</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Toggle <strong>Show/Hide</strong> to control which skills appear on the home page.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Skill
        </button>
      </div>

      {/* Skills grouped */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-12 text-slate-400 dark:border-slate-600">
          <svg className="mb-2 h-10 w-10 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <p className="text-sm">No skills yet. Click <strong>Add Skill</strong> to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {GROUPS.map((g) => {
            const groupSkills = items.filter((s) => s.group === g);
            if (groupSkills.length === 0) return null;
            return (
              <div key={g} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <p className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-400">{g}</p>
                <div className="flex flex-wrap gap-2">
                  {groupSkills.map((s) => (
                    <span
                      key={s.id}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${
                        s.showOnFrontend
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-slate-100 text-slate-500 opacity-70 dark:bg-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {s.name}
                      <button
                        onClick={() => toggleShowOnFrontend(s)}
                        title={s.showOnFrontend ? 'Hide from home page' : 'Show on home page'}
                        className="rounded px-1 text-xs font-semibold transition hover:opacity-70"
                      >
                        {s.showOnFrontend ? 'Hide' : 'Show'}
                      </button>
                      <button
                        onClick={() => openEdit(s)}
                        title="Edit skill"
                        className="rounded text-xs transition hover:opacity-70"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        title="Delete skill"
                        className="rounded text-xs text-red-500 transition hover:opacity-70"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-700">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  {editing ? 'Edit Skill' : 'Add Skill'}
                </h3>
                <button
                  onClick={closeModal}
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal body */}
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Group
                  </label>
                  <select
                    value={form.group ?? 'Delivery'}
                    onChange={(e) => setForm((f) => ({ ...f, group: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  >
                    {GROUPS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Skill Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    placeholder="e.g. React, Agile, Leadership"
                    value={form.name ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="showOnFrontend"
                    type="checkbox"
                    checked={form.showOnFrontend ?? true}
                    onChange={(e) => setForm((f) => ({ ...f, showOnFrontend: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="showOnFrontend" className="text-sm text-slate-700 dark:text-slate-300">
                    Show on home page
                  </label>
                </div>
              </div>

              {/* Modal footer */}
              <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-700">
                <button
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
                >
                  {saving && (
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {editing ? 'Update' : 'Add'} Skill
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
