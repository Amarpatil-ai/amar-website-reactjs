import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface AccountInfo {
  id: string;
  email: string;
  createdAt?: string;
}

export function MyProfilePage() {
  const { user, refreshUser } = useAuth();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    api.get<AccountInfo>('/api/auth/me').then((r) => {
      if (r.success && r.data) {
        setAccount(r.data);
        setEmail(r.data.email);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (newPassword && newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    setSaving(true);
    try {
      const body: { email?: string; currentPassword?: string; newPassword?: string } = {};
      if (email !== account?.email) body.email = email;
      if (newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }
      if (Object.keys(body).length === 0) {
        setMessage({ type: 'error', text: 'No changes to save' });
        setSaving(false);
        return;
      }
      await api.put('/api/auth/me', body);
      await refreshUser();
      setMessage({ type: 'success', text: 'Profile updated successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'Failed to update';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200';

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account settings, email, and password.
        </p>
      </div>

      {/* Profile header card */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-primary-700/10 via-white to-accent-pink/10 p-6 dark:border-slate-700 dark:from-primary-900/20 dark:via-slate-800 dark:to-accent-pink/10">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-pink text-2xl font-bold text-white shadow-lg">
            {(account?.email || user?.email || 'A').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{account?.email || email}</p>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Member since {formatDate(account?.createdAt)}
            </p>
            <span className="mt-2 inline-block rounded-full bg-primary-100 px-3 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
              Admin
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-200">
                <svg className="h-5 w-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Basic Information
              </h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="you@example.com"
                  required
                />
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  This email is used to log in to the admin panel.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-200">
                <svg className="h-5 w-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Change Password
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Enter current password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Min 6 characters"
                    minLength={6}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Leave blank if you don&apos;t want to change your password.
              </p>
            </div>

            {message && (
              <p
                className={`text-sm ${
                  message.type === 'success'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gradient-to-r from-primary-600 to-accent-pink px-5 py-2.5 font-medium text-white shadow-md hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">Account Details</h3>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Account ID</dt>
                <dd className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate" title={account?.id}>
                  {account?.id || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Role</dt>
                <dd className="text-slate-700 dark:text-slate-300">Administrator</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Joined</dt>
                <dd className="text-slate-700 dark:text-slate-300">{formatDate(account?.createdAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/admin/profile?tab=profile"
                  className="text-primary-600 hover:underline dark:text-primary-400"
                >
                  Edit public profile →
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/profile?tab=resume"
                  className="text-primary-600 hover:underline dark:text-primary-400"
                >
                  Resume builder →
                </Link>
              </li>
              <li>
                <Link to="/" target="_blank" className="text-primary-600 hover:underline dark:text-primary-400">
                  View your site →
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
            <p className="text-xs text-amber-800 dark:text-amber-200">
              <strong>Security tip:</strong> Use a strong, unique password and never share it with anyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
