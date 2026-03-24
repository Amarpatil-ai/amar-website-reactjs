import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  imageUrl: string | null;
  author: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=80';

export function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<BlogPost[]>('/api/public/blogs')
      .then((r) => {
        if (r.success && r.data) setPosts(r.data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load blogs'))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString(undefined, { dateStyle: 'long' });

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-900/50">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent-pink px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50/80 to-white dark:from-slate-900/80 dark:to-slate-900">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:py-16">
        <h1 className="mb-10 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Blogs
        </h1>
        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/80 dark:bg-slate-800/50"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-700">
                  <div className="absolute inset-0 animate-pulse bg-slate-300/50 dark:bg-slate-600/50" />
                </div>
                <div className="space-y-4 p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  </div>
                  <div className="h-6 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-8 py-20 text-center shadow-sm dark:border-slate-700/80 dark:bg-slate-800/30">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-accent-pink/10">
              <svg
                className="h-10 w-10 text-accent-pink"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              No posts yet
            </h2>
            <p className="mt-2 max-w-sm text-slate-600 dark:text-slate-400">
              New articles will show up here. Check back soon.
            </p>
          </div>
        ) : (
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id} className="group">
                <Link
                  to={`/blog/${post.slug}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm ring-1 ring-slate-200/50 transition-all duration-300 hover:-translate-y-1 hover:border-accent-pink/30 hover:shadow-xl hover:ring-accent-pink/20 dark:border-slate-700/80 dark:bg-slate-800/50 dark:ring-slate-700/50 dark:hover:border-accent-pink/40 dark:hover:ring-accent-pink/20"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-700">
                    <img
                      src={post.imageUrl || PLACEHOLDER_IMAGE}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="absolute bottom-0 left-0 right-0 h-1 w-0 bg-accent-pink transition-all duration-300 group-hover:w-full" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-pink/15 text-xs font-bold text-accent-pink">
                        {(post.author || 'A').charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                          {post.author || 'Anonymous'}
                        </p>
                        <time
                          dateTime={post.publishedAt}
                          className="text-xs text-slate-500 dark:text-slate-400"
                        >
                          {formatDate(post.publishedAt)}
                        </time>
                      </div>
                    </div>
                    <h2 className="font-display text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-accent-pink dark:text-white dark:group-hover:text-accent-pink sm:text-xl">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {post.excerpt}
                      </p>
                    )}
                    <span className="mt-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-accent-pink">
                      Read article
                      <svg
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
