import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import {
  createCategory,
  deleteCategory,
  fetchAllCategories,
  updateCategory,
  uploadCollectionBannerImage,
  type DbCategory,
} from '@/services/catalogueService';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

export function AdminCategoriesPage() {
  const [collections, setCollections] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadCollections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllCategories();
      setCollections(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load collections.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCollections();
  }, [loadCollections]);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setBannerImageUrl('');
    setDisplayOrder(collections.length);
    setIsActive(true);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (col: DbCategory) => {
    setEditingId(col.id);
    setName(col.name);
    setSlug(col.slug);
    setDescription(col.description ?? '');
    setBannerImageUrl(col.banner_image_url ?? '');
    setDisplayOrder(col.display_order);
    setIsActive(col.is_active);
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSlug = toSlug(slug || trimmedName);

    if (!trimmedName || !trimmedSlug) {
      setFormError('Collection name and slug are required.');
      return;
    }

    setSaving(true);
    setFormError(null);
    setFeedback(null);

    try {
      const payload = {
        name: trimmedName,
        slug: trimmedSlug,
        description: description.trim() || null,
        banner_image_url: bannerImageUrl.trim() || null,
        display_order: Number.isFinite(displayOrder) ? displayOrder : 0,
        is_active: isActive,
      };

      if (editingId) {
        await updateCategory(editingId, payload);
        setFeedback(`Updated collection "${trimmedName}".`);
      } else {
        await createCategory(payload);
        setFeedback(`Created collection "${trimmedName}".`);
      }

      setShowForm(false);
      await loadCollections();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save collection.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col: DbCategory) => {
    if (!window.confirm(`Delete collection "${col.name}" permanently?`)) {
      return;
    }

    setError(null);
    setFeedback(null);
    try {
      await deleteCategory(col.id);
      setFeedback(`Deleted collection "${col.name}".`);
      await loadCollections();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete collection.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Manage NEK product collections in Supabase.
        </p>
        <Button variant="primary" onClick={openAdd} className="text-sm">
          Add New Collection
        </Button>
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

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-body text-base font-semibold text-charcoal">
              {editingId ? 'Edit Collection' : 'Add New Collection'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-muted hover:text-charcoal"
            >
              Cancel
            </button>
          </div>

          {formError && <p className="text-xs text-red-700">{formError}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-charcoal">
                Collection Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) setSlug(toSlug(e.target.value));
                }}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(toSlug(e.target.value))}
                placeholder="floral-bouquets"
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-charcoal">
                Banner Image URL (optional)
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={bannerImageUrl}
                  onChange={(e) => setBannerImageUrl(e.target.value)}
                  placeholder="https://... or upload an image"
                  className="min-w-0 flex-1 rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
                />
                <label className="btn-secondary cursor-pointer text-xs">
                  {uploadingBanner ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    disabled={uploadingBanner || saving}
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setError(null);
                      setFeedback(null);
                      setUploadingBanner(true);
                      void uploadCollectionBannerImage(
                        file,
                        slug || toSlug(name)
                      )
                        .then((url) => {
                          setBannerImageUrl(url);
                          setFeedback(
                            'Banner image uploaded. Click Save Collection to apply.'
                          );
                        })
                        .catch((err) => {
                          setError(
                            err instanceof Error
                              ? err.message
                              : 'Failed to upload banner image.'
                          );
                        })
                        .finally(() => {
                          setUploadingBanner(false);
                        });
                    }}
                  />
                </label>
                {bannerImageUrl.trim() && (
                  <button
                    type="button"
                    disabled={uploadingBanner || saving}
                    onClick={() => setBannerImageUrl('')}
                    className="rounded-lg border border-border-subtle px-2.5 py-2 text-xs text-muted hover:text-charcoal"
                  >
                    Remove
                  </button>
                )}
              </div>
              {bannerImageUrl.trim() && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={bannerImageUrl}
                    alt="Collection banner preview"
                    className="h-16 w-16 rounded-lg border border-border-subtle object-cover"
                  />
                  <span className="text-[11px] text-muted">
                    PNG, JPG, JPEG, or WebP (max 5 MB)
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Display Order
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-charcoal">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                id="col-active"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <label htmlFor="col-active" className="text-xs font-medium">
                Active (visible on public website)
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              className="text-sm"
            >
              {saving ? 'Saving...' : 'Save Collection'}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Loading collections...
        </div>
      ) : collections.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          No collections found in Supabase. Click &ldquo;Add New Collection&rdquo;
          to create your first one.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((col) => (
            <article
              key={col.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-border-subtle bg-surface"
            >
              <div>
                <div className="aspect-video w-full overflow-hidden bg-ivory-cream">
                  {col.banner_image_url ? (
                    <img
                      src={col.banner_image_url}
                      alt={col.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                      No cover image
                    </div>
                  )}
                </div>

                <div className="p-5 pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-2xl font-medium text-charcoal">
                      {col.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                      {col.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-warm-taupe">
                    /{col.slug}
                  </p>
                  {col.description && (
                    <p className="mt-2 text-sm text-muted">{col.description}</p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-4 border-t border-border-subtle px-5 py-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => openEdit(col)}
                  className="text-charcoal underline underline-offset-4"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(col)}
                  className="text-red-700 underline underline-offset-4"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
