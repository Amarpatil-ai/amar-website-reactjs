import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import 'jodit/es2021/jodit.min.css';
import { api } from '../../api/client';
import type { BlogPost } from './AdminBlogs';

const AUTHOR = 'Amar Patil';

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  imageUrl: '',
  additionalImages: [] as string[],
  publishedAt: new Date().toISOString().slice(0, 16),
};

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminBlogEdit() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (isNew) {
      setForm({ ...emptyForm, publishedAt: new Date().toISOString().slice(0, 16) });
      setLoading(false);
      return;
    }
    if (!id) return;
    api
      .get<BlogPost>(`/api/admin/blogs/${id}`)
      .then((r) => {
        if (r.success && r.data) {
          const p = r.data;
          setForm({
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt ?? '',
            content: p.content,
            imageUrl: p.imageUrl ?? '',
            additionalImages: Array.isArray(p.additionalImages) ? p.additionalImages : [],
            publishedAt: p.publishedAt.slice(0, 16),
          });
        }
      })
      .catch(() => setError('Failed to load blog'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const joditConfig = useMemo(
    () => ({
      readonly: false,
      placeholder: 'Write your blog content here...',
      height: 400,
      toolbarButtonSize: 'middle' as const,
      editorClassName: 'jodit-editor-readable',
      iframe: false,
    }),
    []
  );

  const handleTitleChange = (title: string) => {
    setForm((f) => ({
      ...f,
      title,
      ...(isNew ? { slug: toSlug(title) } : {}),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        excerpt: form.excerpt.trim() || null,
        content: form.content.trim(),
        imageUrl: form.imageUrl.trim() || null,
        additionalImages: form.additionalImages.filter((u) => u.trim()).length ? form.additionalImages.filter((u) => u.trim()) : null,
        author: AUTHOR,
        publishedAt: new Date(form.publishedAt).toISOString(),
      };
      if (isNew) {
        await api.post('/api/admin/blogs', payload);
      } else if (id) {
        await api.put(`/api/admin/blogs/${id}`, payload);
      }
      navigate('/admin/blogs');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-slate-500">Loading…</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link
          to="/admin/blogs"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          ← Back to blog list
        </Link>
      </div>
      <h1 className="mb-2 font-display text-2xl font-bold">{isNew ? 'Add blog' : 'Edit blog'}</h1>
      <p className="mb-6 text-sm text-slate-500">
        {isNew ? 'Create a new blog post.' : 'Update the blog post.'}
      </p>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-800/50">
        {error && (
          <p className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Slug (URL)</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="auto from title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Excerpt</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              rows={2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Content *</label>
            <div className="jodit-dark rounded-lg border border-slate-300 dark:border-slate-600 [&_.jodit-container]:rounded-lg [&_.jodit-wysiwyg]:min-h-[350px]">
              <style>{`
                .jodit-dark .jodit-container,
                .jodit-dark .jodit-workplace,
                .jodit-dark .jodit-wysiwyg {
                  background-color: #1e293b !important;
                }
                .jodit-dark .jodit-toolbar__box,
                .jodit-dark .jodit-toolbar-button,
                .jodit-dark .jodit-status-bar {
                  background-color: #1e293b !important;
                  border-color: #334155 !important;
                  color: #e2e8f0 !important;
                }
                .jodit-dark .jodit-toolbar-button__button,
                .jodit-dark .jodit-toolbar-button svg {
                  color: #e2e8f0 !important;
                  fill: #e2e8f0 !important;
                }
                .jodit-dark .jodit-toolbar-button:hover {
                  background-color: #334155 !important;
                }
                .jodit-dark .jodit-wysiwyg,
                .jodit-dark .jodit-wysiwyg p,
                .jodit-dark .jodit-wysiwyg span,
                .jodit-dark .jodit-wysiwyg div,
                .jodit-dark .jodit-wysiwyg li,
                .jodit-dark .jodit-wysiwyg h1,
                .jodit-dark .jodit-wysiwyg h2,
                .jodit-dark .jodit-wysiwyg h3,
                .jodit-dark .jodit-wysiwyg a,
                .jodit-dark .jodit-editor-readable {
                  color: #e2e8f0 !important;
                  background-color: #1e293b !important;
                }
                .jodit-dark .jodit-wysiwyg a {
                  color: #93c5fd !important;
                }
                .jodit-dark .jodit-placeholder {
                  color: #94a3b8 !important;
                }
                .jodit-dark .jodit-dialog,
                .jodit-dark .jodit-popup-container {
                  background-color: #1e293b !important;
                  border-color: #334155 !important;
                }
              `}</style>
              <JoditEditor
                value={form.content}
                config={joditConfig}
                onBlur={(newContent) => setForm((f) => ({ ...f, content: newContent }))}
                onChange={() => {}}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Image URL</label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              placeholder="https://... (featured image)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Additional images</label>
            <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
              Add image URLs, then place <code className="rounded bg-slate-200 px-1 dark:bg-slate-700">{'{{IMAGE_0}}'}</code>, <code className="rounded bg-slate-200 px-1 dark:bg-slate-700">{'{{IMAGE_1}}'}</code>, etc. in the content where each image should appear.
            </p>
            {form.additionalImages.map((url, i) => (
              <div key={i} className="mb-2 flex gap-2">
                <input
                  type="url"
                  value={url}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      additionalImages: f.additionalImages.map((u, j) => (j === i ? e.target.value : u)),
                    }))
                  }
                  placeholder="https://..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      additionalImages: f.additionalImages.filter((_, j) => j !== i),
                    }))
                  }
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, additionalImages: [...f.additionalImages, ''] }))}
              className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-accent-pink hover:text-accent-pink dark:border-slate-600 dark:text-slate-400 dark:hover:border-accent-pink/50"
            >
              + Add image URL
            </button>
          </div>
          <div>
            <p className="mb-1 text-sm text-slate-500 dark:text-slate-400">Author: {AUTHOR}</p>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Publish date & time</label>
            <input
              type="datetime-local"
              value={form.publishedAt}
              onChange={(e) => setForm((f) => ({ ...f, publishedAt: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving…' : isNew ? 'Create' : 'Update'}
            </button>
            <Link
              to="/admin/blogs"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
