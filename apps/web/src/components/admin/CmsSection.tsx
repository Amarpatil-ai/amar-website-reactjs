import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { ServiceCard, TimelineEntry } from '../../data/homeContent';

const iconOptions = ['delivery', 'stakeholder', 'risk', 'execution'];

interface HomePageImages {
  aboutImageUrl?: string | null;
  heroImageUrl?: string | null;
}

export function CmsSection() {
  const toast = useToast();
  const [serviceCards, setServiceCards] = useState<ServiceCard[]>([]);
  const [education, setEducation] = useState<TimelineEntry[]>([]);
  const [homePageImages, setHomePageImages] = useState<HomePageImages>({ aboutImageUrl: '/about.png' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);

  const load = () => {
    api.get<{ serviceCards: ServiceCard[]; education: TimelineEntry[]; homePageImages?: HomePageImages }>('/api/admin/cms')
      .then((r) => {
        if (r.success && r.data) {
          setServiceCards(r.data.serviceCards || []);
          setEducation(r.data.education || []);
          setHomePageImages(r.data.homePageImages || { aboutImageUrl: '/about.png' });
        }
      })
      .catch((e) => {
        console.error(e);
        toast.error(e instanceof Error ? e.message : 'Failed to load');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'hero' | 'about'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    if (type === 'hero') {
      setUploadingHero(true);
    } else {
      setUploadingAbout(true);
    }

    try {
      const res = await api.uploadImage<{ url: string; key: string }>(file, 'home-page');
      if (res.success && res.data) {
        if (type === 'hero') {
          setHomePageImages((h) => ({ ...h, heroImageUrl: res.data!.url }));
        } else {
          setHomePageImages((h) => ({ ...h, aboutImageUrl: res.data!.url }));
        }
        toast.info('Image uploaded! Click "Save All" to apply changes.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upload image');
    } finally {
      if (type === 'hero') {
        setUploadingHero(false);
      } else {
        setUploadingAbout(false);
      }
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/api/admin/cms', { serviceCards, education, homePageImages });
      toast.success('Website content saved successfully');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const addServiceCard = () => {
    setServiceCards((c) => [...c, { id: crypto.randomUUID(), icon: 'delivery', title: '', description: '' }]);
  };

  const updateServiceCard = (i: number, field: keyof ServiceCard, value: string) => {
    setServiceCards((c) => {
      const next = [...c];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  };

  const removeServiceCard = (i: number) => {
    setServiceCards((c) => c.filter((_, j) => j !== i));
  };

  const addEducation = () => {
    setEducation((e) => [...e, { id: crypto.randomUUID(), title: '', period: '', subtitle: '', description: '' }]);
  };

  const updateEducation = (i: number, field: keyof TimelineEntry, value: string) => {
    setEducation((e) => {
      const next = [...e];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  };

  const removeEducation = (i: number) => {
    setEducation((e) => e.filter((_, j) => j !== i));
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Website CMS</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-primary-600 px-4 py-2 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save All'}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 font-medium">Home Page Images</h3>
        <p className="mb-4 text-sm text-slate-500">
          Upload images or set image URLs for the home page. Use full URLs (https://...) or paths like /me.png for files in the public folder. Leave empty to use defaults.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Hero Photo</label>
            <p className="mb-1 text-xs text-slate-500">Main photo in the hero section (top of home page)</p>
            {homePageImages.heroImageUrl && (
              <div className="mb-2">
                <img
                  src={homePageImages.heroImageUrl}
                  alt="Hero"
                  className="h-24 w-auto rounded border border-slate-300 dark:border-slate-600 object-cover"
                />
              </div>
            )}
            <div className="flex gap-2">
              <label className="cursor-pointer rounded border border-primary-600 bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-900/30">
                {uploadingHero ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'hero')}
                  disabled={uploadingHero}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={homePageImages.heroImageUrl ?? ''}
                onChange={(e) => setHomePageImages((h) => ({ ...h, heroImageUrl: e.target.value || null }))}
                placeholder="/me.png"
                className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">About Section Image</label>
            <p className="mb-1 text-xs text-slate-500">Image in the About Me section</p>
            {homePageImages.aboutImageUrl && (
              <div className="mb-2">
                <img
                  src={homePageImages.aboutImageUrl}
                  alt="About"
                  className="h-24 w-auto rounded border border-slate-300 dark:border-slate-600 object-cover"
                />
              </div>
            )}
            <div className="flex gap-2">
              <label className="cursor-pointer rounded border border-primary-600 bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-900/30">
                {uploadingAbout ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'about')}
                  disabled={uploadingAbout}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={homePageImages.aboutImageUrl ?? ''}
                onChange={(e) => setHomePageImages((h) => ({ ...h, aboutImageUrl: e.target.value || null }))}
                placeholder="/about.png"
                className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700"
              />
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">Max file size: 5MB. Supported formats: JPEG, PNG, GIF, WebP</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 font-medium">Service Cards (What I Can Do)</h3>
        <div className="space-y-4">
          {serviceCards.map((card, i) => (
            <div key={card.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-600">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Card {i + 1}</span>
                <button onClick={() => removeServiceCard(i)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-500">Icon</label>
                  <select
                    value={card.icon}
                    onChange={(e) => updateServiceCard(i, 'icon', e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                  >
                    {iconOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500">Title</label>
                  <input
                    value={card.title}
                    onChange={(e) => updateServiceCard(i, 'title', e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                    placeholder="e.g. Delivery"
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-xs text-slate-500">Description</label>
                <textarea
                  value={card.description}
                  onChange={(e) => updateServiceCard(i, 'description', e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                  placeholder="Card description..."
                />
              </div>
            </div>
          ))}
          <button onClick={addServiceCard} className="text-sm text-primary-600 hover:underline">
            + Add Service Card
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 font-medium">Education (My Education & Experience - left column)</h3>
        <div className="space-y-4">
          {education.map((entry, i) => (
            <div key={entry.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-600">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Entry {i + 1}</span>
                <button onClick={() => removeEducation(i)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-500">Title</label>
                  <input
                    value={entry.title}
                    onChange={(e) => updateEducation(i, 'title', e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                    placeholder="e.g. MBA - Operations"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500">Period</label>
                  <input
                    value={entry.period}
                    onChange={(e) => updateEducation(i, 'period', e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                    placeholder="e.g. 2015"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500">Subtitle</label>
                  <input
                    value={entry.subtitle}
                    onChange={(e) => updateEducation(i, 'subtitle', e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                    placeholder="e.g. Management Degree"
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-xs text-slate-500">Description</label>
                <textarea
                  value={entry.description}
                  onChange={(e) => updateEducation(i, 'description', e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
                />
              </div>
            </div>
          ))}
          <button onClick={addEducation} className="text-sm text-primary-600 hover:underline">
            + Add Education Entry
          </button>
        </div>
      </div>
    </div>
  );
}
