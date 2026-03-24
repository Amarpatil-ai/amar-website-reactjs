import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../api/client';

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
  message: string;
  createdAt: string;
}

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80';

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentForm, setCommentForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    api.get<BlogPost>(`/api/public/blogs/${slug}`)
      .then((r) => { if (r.success && r.data) setPost(r.data); else setError('Post not found'); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load post'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    setCommentsLoading(true);
    api.get<BlogComment[]>(`/api/public/blogs/${slug}/comments`)
      .then((r) => { if (r.success && r.data) setComments(r.data); })
      .catch(() => {})
      .finally(() => setCommentsLoading(false));
  }, [slug]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !commentForm.name.trim() || !commentForm.message.trim()) return;
    setSubmitting(true);
    setSubmitStatus('idle');
    setSubmitError(null);
    try {
      const r = await api.post<BlogComment>(`/api/public/blogs/${slug}/comments`, {
        name: commentForm.name.trim(),
        email: commentForm.email.trim() || undefined,
        message: commentForm.message.trim(),
      });
      if (r.success && r.data) {
        setComments((prev) => [...prev, r.data!]);
        setCommentForm({ name: '', email: '', message: '' });
        setSubmitStatus('success');
        setTimeout(() => setSubmitStatus('idle'), 5000);
      }
    } catch (err: unknown) {
      setSubmitStatus('error');
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString(undefined, { dateStyle: 'long' });

  if (!slug || loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900/50">
        <div className="w-full px-6 py-12 sm:px-8 lg:px-12">
          <div className="animate-pulse space-y-8">
            <div className="h-10 w-40 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="aspect-[2/1] rounded-2xl bg-slate-200 dark:bg-slate-700" />
            <div className="space-y-4">
              <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-6 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-900/50">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <svg className="h-7 w-7 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Post not found</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">{error || 'This article may have been moved or removed.'}</p>
          <Link
            to="/blog"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-accent-pink px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = post.imageUrl || PLACEHOLDER_IMAGE;
  const authorName = post.author || 'Anonymous';

  // Replace {{IMAGE_0}}, {{IMAGE_1}}, ... in content with inline images from additionalImages
  const additionalImages = post.additionalImages ?? [];
  let bodyHtml = post.content;
  additionalImages.forEach((url, i) => {
    const placeholder = `{{IMAGE_${i}}}`;
    const imgHtml = `<figure class="blog-inline-figure my-10 max-w-3xl mx-auto overflow-hidden rounded-2xl shadow-md border border-slate-200/80 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"><img src="${url.replace(/"/g, '&quot;')}" alt="" class="w-full aspect-[16/10] object-cover" loading="lazy" /></figure>`;
    bodyHtml = bodyHtml.split(placeholder).join(imgHtml);
  });

  return (
    <article className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/80 dark:to-slate-900">
      {/* Featured image - full width edge to edge */}
      <div className="w-full overflow-hidden">
        <img
          src={imageUrl}
          alt=""
          className="aspect-[21/9] w-full object-cover"
        />
      </div>

      <div className="w-full px-6 pb-20 pt-8 sm:px-8 sm:pt-12 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-3xl">
        {/* Title block */}
        <div className="mt-10 sm:mt-12">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-pink/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-pink">
              Blog
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {formatDate(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl md:text-[2.75rem]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              {post.excerpt}
            </p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-pink/20 text-sm font-bold text-accent-pink">
              {authorName.charAt(0)}
            </div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">{authorName}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Author</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-10 h-px w-20 rounded-full bg-accent-pink/50" />

        {/* Article body — {{IMAGE_0}}, {{IMAGE_1}}, etc. are replaced with inline images */}
          <div
            className="blog-content
              prose prose-slate dark:prose-invert prose-lg max-w-none
              prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight
              prose-h2:mt-14 prose-h2:mb-4 prose-h2:text-2xl prose-h2:text-slate-900 dark:prose-h2:text-white
              prose-h3:mt-10 prose-h3:mb-3 prose-h3:text-xl prose-h3:text-slate-800 dark:prose-h3:text-slate-200
              prose-p:leading-[1.75] prose-p:text-slate-700 dark:prose-p:text-slate-300
              prose-a:font-medium prose-a:text-accent-pink prose-a:no-underline hover:prose-a:underline
              prose-img:rounded-xl prose-img:shadow-lg
              prose-strong:text-slate-900 dark:prose-strong:text-white
              prose-ul:my-6 prose-li:my-1
              prose-blockquote:border-l-4 prose-blockquote:border-accent-pink prose-blockquote:bg-slate-50 prose-blockquote:py-1 prose-blockquote:italic dark:prose-blockquote:bg-slate-800/50
              [&_.blog-inline-figure]:my-10 [&_.blog-inline-figure]:rounded-2xl"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </div>
      </div>

      {/* ── COMMENTS SECTION ── */}
      <div className="border-t border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900/30">
        <div className="w-full px-6 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-3xl space-y-10">

            {/* Comment list */}
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'Comment' : 'Comments'}` : 'Comments'}
              </h2>

              {commentsLoading ? (
                <div className="mt-6 space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700" />
                        <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <p className="mt-4 text-slate-500 dark:text-slate-400">No comments yet. Be the first to share your thoughts!</p>
              ) : (
                <div className="mt-6 space-y-4">
                  {comments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800/60">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-pink/15 text-sm font-bold text-accent-pink">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            {new Date(c.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{c.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comment form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Leave a comment</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your thoughts are welcome — no account needed.</p>

              {submitStatus === 'success' && (
                <div className="mt-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm font-medium text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300">
                  Comment posted successfully! Thanks for sharing your thoughts.
                </div>
              )}
              {submitStatus === 'error' && (
                <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300">
                  {submitError || 'Something went wrong. Please try again.'}
                </div>
              )}

              <form onSubmit={handleCommentSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5">
                      Name <span className="text-accent-pink">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={commentForm.name}
                      onChange={(e) => setCommentForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent-pink focus:ring-2 focus:ring-accent-pink/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5">
                      Email <span className="text-slate-400 font-normal normal-case">(optional, not shown)</span>
                    </label>
                    <input
                      type="email"
                      value={commentForm.email}
                      onChange={(e) => setCommentForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent-pink focus:ring-2 focus:ring-accent-pink/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5">
                    Comment <span className="text-accent-pink">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={commentForm.message}
                    onChange={(e) => setCommentForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="What are your thoughts on this article?"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent-pink focus:ring-2 focus:ring-accent-pink/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-500 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting || !commentForm.name.trim() || !commentForm.message.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent-pink px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Posting…
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Post Comment
                    </>
                  )}
                </button>
              </form>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom CTA card - full width */}
      <div className="border-t border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/30">
        <div className="w-full px-6 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Thanks for reading.
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Explore more articles on the blog.
            </p>
            <Link
              to="/blog"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent-pink px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              Back to Blog
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
