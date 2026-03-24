import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

interface Profile {
  id: string;
  fullName: string;
  title: string;
  tagline: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedIn: string | null;
  github: string | null;
  twitter: string | null;
  photoUrl: string | null;
}

export function ProfileSection() {
  const toast = useToast();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    api
      .get<Profile>('/api/admin/profile')
      .then((r) => {
        if (r.success && r.data) {
          const d = r.data;
          setForm(d.id ? d : { fullName: '', title: '', tagline: '', bio: '', email: '', phone: '', location: '', linkedIn: '', github: '', twitter: '', photoUrl: '' });
        }
      })
      .catch((e) => {
        console.error(e);
        setForm({ fullName: '', title: '', tagline: '', bio: '', email: '', phone: '', location: '', linkedIn: '', github: '', twitter: '', photoUrl: '' });
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setUploadingPhoto(true);
    try {
      const res = await api.uploadProfilePhoto<{ url: string; key: string }>(file);
      if (res.success && res.data) {
        setForm((f) => ({ ...f, photoUrl: res.data!.url }));
        toast.info('Photo uploaded! Click "Save Profile" to apply changes.');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!form.fullName?.trim() || !form.title?.trim()) {
      toast.error('Full Name and Title are required');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put<Profile>('/api/admin/profile', form);
      if (res.success && res.data) {
        setForm(res.data);
        toast.success('Profile saved successfully');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  const inputClass = 'mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Full Name</label>
          <input
            value={form.fullName ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input
            value={form.title ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium">Tagline</label>
        <input
          value={form.tagline ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Bio</label>
        <textarea
          value={form.bio ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          rows={4}
          className={inputClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={form.email ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Phone</label>
          <input
            value={form.phone ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Location</label>
          <input
            value={form.location ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Profile Photo</label>
          <div className="space-y-2">
            {form.photoUrl && (
              <div className="relative">
                <img
                  src={form.photoUrl}
                  alt="Profile"
                  className="h-20 w-20 rounded-full object-cover border-2 border-slate-300 dark:border-slate-600"
                />
              </div>
            )}
            <div className="flex gap-2">
              <label className="cursor-pointer rounded border border-primary-600 bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-900/30">
                {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.photoUrl ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, photoUrl: e.target.value || null }))}
                placeholder="Or enter image URL"
                className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload an image or paste a URL. Max size: 5MB
            </p>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">LinkedIn</label>
          <input
            value={form.linkedIn ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, linkedIn: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">GitHub</label>
          <input
            value={form.github ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
            className={inputClass}
          />
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded-lg bg-primary-600 px-4 py-2 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  );
}
