import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

const AUTHOR = 'Amar Patil';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  imageUrl: string | null;
  additionalImages?: string[] | null;
  author: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  _count?: { comments: number };
}

interface BlogComment {
  id: string;
  name: string;
  email: string | null;
  message: string;
  isApproved: boolean;
  createdAt: string;
}

export function AdminBlogs() {
  const toast = useToast();
  const { confirm } = useConfirm();
  const [list, setList] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Comments panel state
  const [commentsPost, setCommentsPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get<BlogPost[]>('/api/admin/blogs')
      .then((r) => { if (r.success && r.data) setList(r.data); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirm({ title: 'Delete Blog Post', message: `"${title}" will be permanently deleted including all its comments. This action cannot be undone.` });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/blogs/${id}`);
      if (commentsPost?.id === id) setCommentsPost(null);
      toast.success('Blog post deleted');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const openComments = async (post: BlogPost) => {
    setCommentsPost(post);
    setCommentsLoading(true);
    try {
      const r = await api.get<BlogComment[]>(`/api/admin/blogs/${post.id}/comments`);
      if (r.success && r.data) setComments(r.data);
    } catch { /* ignore */ }
    finally { setCommentsLoading(false); }
  };

  const handleDeleteComment = async (commentId: string) => {
    const ok = await confirm({ title: 'Delete Comment', message: 'This comment will be permanently removed. This action cannot be undone.' });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/blogs/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      // Refresh list to update count
      toast.success('Comment deleted');
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete comment');
    }
  };

  const handleToggleApprove = async (comment: BlogComment) => {
    try {
      const r = await api.patch<BlogComment>(`/api/admin/blogs/comments/${comment.id}`, {
        isApproved: !comment.isApproved,
      });
      if (r.success && r.data) {
        setComments((prev) => prev.map((c) => c.id === comment.id ? r.data! : c));
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update comment');
    }
  };

  const formatDate = (s: string) => new Date(s).toLocaleDateString(undefined, { dateStyle: 'medium' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 font-display text-2xl font-bold">Blog list</h1>
        <p className="text-sm text-slate-500">
          Manage blog posts. Published posts appear on the website blog page.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-semibold">All posts</h2>
        <Link
          to="/admin/blogs/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Add blog
        </Link>
      </div>

      {error && (
        <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : list.length === 0 ? (
        <p className="text-slate-500">No blog posts yet. Click "Add blog" to create one.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((post) => (
            <li key={post.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{post.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <span>{post.author || AUTHOR} · {formatDate(post.publishedAt)}</span>
                    {new Date(post.publishedAt) > new Date() && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                        Scheduled
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openComments(post)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                        commentsPost?.id === post.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      {post._count?.comments ?? 0} {(post._count?.comments ?? 0) === 1 ? 'comment' : 'comments'}
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/admin/blogs/${post.id}/edit`}
                    className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id, post.title)}
                    className="rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/30"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Inline comments panel */}
              {commentsPost?.id === post.id && (
                <div className="mt-1 rounded-lg border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-900/10">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Comments for "{post.title}"
                    </h3>
                    <button
                      onClick={() => setCommentsPost(null)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {commentsLoading ? (
                    <p className="text-sm text-slate-500">Loading comments…</p>
                  ) : comments.length === 0 ? (
                    <p className="text-sm text-slate-500">No comments yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {comments.map((c) => (
                        <div key={c.id} className={`rounded-lg border bg-white p-3 dark:bg-slate-800 ${c.isApproved ? 'border-slate-200 dark:border-slate-700' : 'border-amber-200 dark:border-amber-800'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-sm text-slate-900 dark:text-white">{c.name}</span>
                                {c.email && <span className="text-xs text-slate-400">{c.email}</span>}
                                {!c.isApproved && (
                                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                    Hidden
                                  </span>
                                )}
                                <span className="text-xs text-slate-400">{formatDate(c.createdAt)}</span>
                              </div>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{c.message}</p>
                            </div>
                            <div className="flex flex-shrink-0 gap-1.5">
                              <button
                                onClick={() => handleToggleApprove(c)}
                                className={`rounded px-2 py-1 text-xs font-medium transition ${
                                  c.isApproved
                                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-300'
                                    : 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300'
                                }`}
                              >
                                {c.isApproved ? 'Hide' : 'Show'}
                              </button>
                              <button
                                onClick={() => handleDeleteComment(c.id)}
                                className="rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
