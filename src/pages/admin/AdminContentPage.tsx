import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import {
  DEFAULT_SITE_CONTENT,
  fetchAllSiteContent,
  uploadSiteAsset,
  upsertSiteContent,
  type SiteContentKey,
  type SiteContentMap,
} from '@/services/contentService';

interface FieldDescriptor {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'image';
}

const SECTION_META: Record<
  SiteContentKey,
  { title: string; fields: FieldDescriptor[] }
> = {
  home: {
    title: 'Homepage',
    fields: [
      { key: 'heroEyebrow', label: 'Hero Eyebrow', type: 'text' },
      { key: 'heroHeading', label: 'Hero Heading', type: 'textarea' },
      { key: 'heroDescription', label: 'Hero Description', type: 'textarea' },
      { key: 'heroImage', label: 'Hero Image', type: 'image' },
      { key: 'storyEyebrow', label: 'Brand Story Eyebrow', type: 'text' },
      { key: 'storyHeading', label: 'Brand Story Heading', type: 'text' },
      { key: 'storyDescription', label: 'Brand Story Description', type: 'textarea' },
      { key: 'storyImage', label: 'Brand Story Image', type: 'image' },
      { key: 'customEyebrow', label: 'Custom Creations Eyebrow', type: 'text' },
      { key: 'customHeading', label: 'Custom Creations Heading', type: 'text' },
      { key: 'customDescription', label: 'Custom Creations Description', type: 'textarea' },
      { key: 'customImage', label: 'Custom Creations Image', type: 'image' },
      { key: 'finalCtaHeading', label: 'Final CTA Heading', type: 'text' },
      { key: 'finalCtaDescription', label: 'Final CTA Description', type: 'textarea' },
    ],
  },
  our_story: {
    title: 'Our Story',
    fields: [
      { key: 'heroEyebrow', label: 'Hero Eyebrow', type: 'text' },
      { key: 'heroHeading', label: 'Hero Heading', type: 'text' },
      { key: 'heroDescription', label: 'Hero Description', type: 'textarea' },
      { key: 'heroImage', label: 'Hero Image', type: 'image' },
      { key: 'storyHeading', label: 'Story Section Heading', type: 'text' },
      { key: 'storyParagraph1', label: 'Story Paragraph 1', type: 'textarea' },
      { key: 'storyParagraph2', label: 'Story Paragraph 2', type: 'textarea' },
      { key: 'storyImage', label: 'Story Section Image', type: 'image' },
      { key: 'finalCtaHeading', label: 'Final CTA Heading', type: 'text' },
      { key: 'finalCtaDescription', label: 'Final CTA Description', type: 'textarea' },
    ],
  },
  collections: {
    title: 'Collections',
    fields: [
      { key: 'heroEyebrow', label: 'Hero Eyebrow', type: 'text' },
      { key: 'heroHeading', label: 'Hero Heading', type: 'text' },
      { key: 'heroDescription', label: 'Hero Description', type: 'textarea' },
      { key: 'featuredEyebrow', label: 'Featured Eyebrow', type: 'text' },
      { key: 'featuredHeading', label: 'Featured Heading', type: 'text' },
      { key: 'featuredDescription', label: 'Featured Description', type: 'textarea' },
      { key: 'featuredImage', label: 'Featured Image', type: 'image' },
      { key: 'customCtaHeading', label: 'Custom Order CTA Heading', type: 'text' },
      { key: 'customCtaDescription', label: 'Custom Order CTA Description', type: 'textarea' },
    ],
  },
  custom_creations: {
    title: 'Custom Creations',
    fields: [
      { key: 'heroEyebrow', label: 'Hero Eyebrow', type: 'text' },
      { key: 'heroHeading', label: 'Hero Heading', type: 'text' },
      { key: 'heroDescription', label: 'Hero Description', type: 'textarea' },
      { key: 'heroImage', label: 'Hero Image', type: 'image' },
      { key: 'finalCtaHeading', label: 'Final CTA Heading', type: 'text' },
      { key: 'finalCtaDescription', label: 'Final CTA Description', type: 'textarea' },
    ],
  },
  contact: {
    title: 'Contact & Social Links',
    fields: [
      { key: 'heroEyebrow', label: 'Hero Eyebrow', type: 'text' },
      { key: 'heroHeading', label: 'Hero Heading', type: 'text' },
      { key: 'heroDescription', label: 'Hero Description', type: 'textarea' },
      { key: 'instagramHandle', label: 'Instagram Handle', type: 'text' },
      { key: 'instagramUrl', label: 'Instagram URL', type: 'text' },
      { key: 'finalCtaHeading', label: 'Final CTA Heading', type: 'text' },
      { key: 'finalCtaDescription', label: 'Final CTA Description', type: 'textarea' },
    ],
  },
  footer: {
    title: 'Footer',
    fields: [
      { key: 'tagline', label: 'Brand Tagline', type: 'text' },
      { key: 'description', label: 'Footer Description', type: 'textarea' },
      { key: 'copyrightNote', label: 'Copyright Note', type: 'text' },
    ],
  },
};

const SECTION_KEYS = Object.keys(SECTION_META) as SiteContentKey[];

export function AdminContentPage() {
  const [activeKey, setActiveKey] = useState<SiteContentKey>('home');
  const [contentMap, setContentMap] =
    useState<SiteContentMap>(DEFAULT_SITE_CONTENT);
  const [activeFlags, setActiveFlags] = useState<Record<SiteContentKey, boolean>>({
    home: true,
    our_story: true,
    collections: true,
    custom_creations: true,
    contact: true,
    footer: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAllSiteContent();
      const nextMap: SiteContentMap = { ...DEFAULT_SITE_CONTENT };
      const nextFlags: Record<SiteContentKey, boolean> = {
        home: true,
        our_story: true,
        collections: true,
        custom_creations: true,
        contact: true,
        footer: true,
      };

      for (const row of rows) {
        if (row.section_key in nextMap) {
          const k = row.section_key as SiteContentKey;
          Object.assign(nextMap[k], row.content);
          nextFlags[k] = row.is_active;
        }
      }

      setContentMap(nextMap);
      setActiveFlags(nextFlags);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load site content.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const currentSection = contentMap[activeKey] as unknown as Record<
    string,
    string
  >;
  const currentMeta = SECTION_META[activeKey];

  const handleFieldChange = (fieldKey: string, value: string) => {
    setContentMap((prev) => ({
      ...prev,
      [activeKey]: {
        ...prev[activeKey],
        [fieldKey]: value,
      },
    }));
  };

  const handleImageUpload = async (fieldKey: string, file: File | undefined) => {
    if (!file) return;
    setUploadingField(fieldKey);
    setError(null);
    setFeedback(null);
    try {
      const publicUrl = await uploadSiteAsset(activeKey, file);
      handleFieldChange(fieldKey, publicUrl);
      setFeedback('Image uploaded to site-assets. Click "Save Changes" to publish.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);

    try {
      await upsertSiteContent(
        activeKey,
        currentMeta.title,
        contentMap[activeKey],
        activeFlags[activeKey]
      );
      setFeedback(`Saved "${currentMeta.title}" content successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save site content.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTION_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActiveKey(key);
              setFeedback(null);
              setError(null);
            }}
            className={`min-h-10 rounded-lg px-3.5 text-xs font-medium transition-colors ${
              activeKey === key
                ? 'bg-charcoal text-ivory-cream'
                : 'border border-border-subtle bg-surface text-charcoal hover:bg-dusty-rose/40'
            }`}
          >
            {SECTION_META[key].title}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-sage-green/40 bg-surface-sage px-4 py-3 text-xs text-charcoal">
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Loading CMS content...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-border-subtle bg-surface p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <h2 className="font-heading text-2xl font-medium text-charcoal">
              {currentMeta.title}
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
              <input
                type="checkbox"
                checked={activeFlags[activeKey]}
                onChange={(e) =>
                  setActiveFlags((prev) => ({
                    ...prev,
                    [activeKey]: e.target.checked,
                  }))
                }
              />
              Section Active
            </label>
          </div>

          <div className="space-y-4">
            {currentMeta.fields.map((field) => {
              const value = currentSection[field.key] ?? '';
              return (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-charcoal">
                    {field.label}
                  </label>

                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={value}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      className="mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm text-charcoal"
                    />
                  ) : field.type === 'image' ? (
                    <div className="mt-1.5 space-y-2">
                      <input
                        type="text"
                        value={value}
                        onChange={(e) =>
                          handleFieldChange(field.key, e.target.value)
                        }
                        placeholder="/images/products/... or https://..."
                        className="w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm text-charcoal"
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingField === field.key}
                          onChange={(e) =>
                            void handleImageUpload(
                              field.key,
                              e.target.files?.[0]
                            )
                          }
                          className="text-xs text-muted file:mr-2 file:rounded-lg file:border file:border-border-subtle file:bg-ivory-cream file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-charcoal"
                        />
                        {uploadingField === field.key && (
                          <span className="text-xs text-muted">
                            Uploading...
                          </span>
                        )}
                      </div>
                      {value && (
                        <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-border-subtle bg-ivory-cream p-1">
                          <img
                            src={value}
                            alt={field.label}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={value}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      className="mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm text-charcoal"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={saving || Boolean(uploadingField)}
              className="text-sm"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
