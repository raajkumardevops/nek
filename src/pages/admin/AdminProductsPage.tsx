import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { CustomisationOptionsBuilder } from '@/features/admin/components/CustomisationOptionsBuilder';
import {
  createProduct,
  deleteProduct,
  fetchAllCategories,
  fetchAllProducts,
  formatAvailabilityLabel,
  getPrimaryProductImage,
  updateProduct,
  type DbAvailability,
  type DbCategory,
  type DbProduct,
  type DbProductImage,
  type ProductCustomisationOption,
} from '@/services/catalogueService';
import {
  cleanupProductStorageImages,
  deleteProductImage,
  fetchProductImages,
  setPrimaryProductImage,
  uploadMultipleProductImages,
  validateProductImageFile,
} from '@/services/productImageService';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  category_id: string;
  primary_image_url: string;
  price: string;
  availability: DbAvailability;
  is_featured: boolean;
  is_active: boolean;
  customisation_options: ProductCustomisationOption[];
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  slug: '',
  description: '',
  category_id: '',
  primary_image_url: '',
  price: '',
  availability: 'made_to_order',
  is_featured: false,
  is_active: true,
  customisation_options: [],
};

export function AdminProductsPage() {
  const [collections, setCollections] = useState<DbCategory[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [viewingProduct, setViewingProduct] = useState<DbProduct | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [productImages, setProductImages] = useState<DbProductImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods] = await Promise.all([
        fetchAllCategories(),
        fetchAllProducts(),
      ]);
      setCollections(cats);
      setProducts(prods);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        categoryFilter === 'all' || p.category_id === categoryFilter;
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.slug.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, search, categoryFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setFormState({
      ...EMPTY_FORM,
      category_id: collections[0]?.id ?? '',
    });
    setSelectedFiles([]);
    setFilePreviews([]);
    setProductImages([]);
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (product: DbProduct) => {
    setEditingId(product.id);
    setFormState({
      name: product.name,
      slug: product.slug,
      description: product.description ?? '',
      category_id: product.category_id,
      primary_image_url: getPrimaryProductImage(product),
      price: product.price !== null ? String(product.price) : '',
      availability: product.availability,
      is_featured: product.is_featured,
      is_active: product.is_active,
      customisation_options: product.customisation_options ?? [],
    });
    setSelectedFiles([]);
    setFilePreviews([]);
    setProductImages(product.product_images ?? []);
    setFormError(null);
    setShowForm(true);
  };

  const handleFileSelection = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    for (const file of files) {
      const err = validateProductImageFile(file);
      if (err) {
        setFormError(err);
        return;
      }
    }

    setFormError(null);
    setSelectedFiles(files);
    setFilePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleUploadSelectedForEdit = async () => {
    if (!editingId || selectedFiles.length === 0 || uploadingImages) return;
    setUploadingImages(true);
    setFormError(null);
    try {
      await uploadMultipleProductImages(
        editingId,
        formState.name || 'Product',
        selectedFiles,
        productImages.length
      );
      const refreshed = await fetchProductImages(editingId);
      setProductImages(refreshed);
      setSelectedFiles([]);
      setFilePreviews([]);
      setFeedback('Uploaded product image(s) successfully.');
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to upload image(s).'
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!editingId) return;
    setFormError(null);
    try {
      await setPrimaryProductImage(editingId, imageId);
      const refreshed = await fetchProductImages(editingId);
      setProductImages(refreshed);
      setFeedback('Updated primary product image.');
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to set primary image.'
      );
    }
  };

  const handleDeleteImage = async (img: DbProductImage) => {
    if (!editingId) return;
    if (!window.confirm('Delete this product image permanently?')) return;
    setFormError(null);
    try {
      await deleteProductImage(img);
      const refreshed = await fetchProductImages(editingId);
      setProductImages(refreshed);
      setFeedback('Deleted product image.');
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to delete image.'
      );
    }
  };

  const handleDelete = async (product: DbProduct) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) {
      return;
    }

    setError(null);
    setFeedback(null);
    try {
      await cleanupProductStorageImages(product);
      await deleteProduct(product.id);
      setFeedback(`Deleted product "${product.name}".`);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete product.'
      );
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedSlug = toSlug(formState.slug || trimmedName);

    if (!trimmedName || !trimmedSlug) {
      setFormError('Product Name and Product Slug are required.');
      return;
    }
    if (!formState.category_id) {
      setFormError('Please select a collection.');
      return;
    }

    const parsedPrice = formState.price.trim()
      ? Number(formState.price)
      : null;
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setFormError('Price must be a valid non-negative number.');
      return;
    }

    const seenIds = new Set<string>();
    for (const opt of formState.customisation_options) {
      if (!opt.label.trim()) {
        setFormError('Every customisation option must have a label.');
        return;
      }
      if (seenIds.has(opt.id)) {
        setFormError(`Duplicate customisation option ID: ${opt.id}`);
        return;
      }
      seenIds.add(opt.id);
      if (opt.type === 'select' && (!opt.options || opt.options.length === 0)) {
        setFormError(
          `Select option "${opt.label}" must have at least one choice.`
        );
        return;
      }
    }

    setSaving(true);
    setFormError(null);
    setFeedback(null);

    try {
      const payload = {
        category_id: formState.category_id,
        name: trimmedName,
        slug: trimmedSlug,
        description: formState.description.trim() || null,
        price: parsedPrice,
        availability: formState.availability,
        is_featured: formState.is_featured,
        is_active: formState.is_active,
        customisation_options: formState.customisation_options.map((opt) => ({
          ...opt,
          label: opt.label.trim(),
          placeholder: opt.placeholder?.trim() || undefined,
        })),
        primary_image_url: formState.primary_image_url.trim() || null,
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        if (selectedFiles.length > 0) {
          await uploadMultipleProductImages(
            editingId,
            trimmedName,
            selectedFiles,
            productImages.length
          );
        }
        setFeedback(`Updated product "${trimmedName}".`);
      } else {
        const created = await createProduct(payload);
        if (selectedFiles.length > 0) {
          await uploadMultipleProductImages(
            created.id,
            trimmedName,
            selectedFiles,
            0
          );
        }
        setFeedback(`Created product "${trimmedName}".`);
      }

      setShowForm(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="min-h-10 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm sm:w-64"
          />
          <select
            aria-label="Filter by collection"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-10 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm"
          >
            <option value="all">All Collections</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="primary"
          onClick={openAddForm}
          disabled={collections.length === 0}
          className="text-sm"
        >
          Add New Product
        </Button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-body text-base font-semibold text-charcoal">
              {editingId ? 'Edit Product' : 'Add New Product'}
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
                Product Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    name: e.target.value,
                    slug: editingId ? prev.slug : toSlug(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Product Slug *
              </label>
              <input
                type="text"
                required
                value={formState.slug}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    slug: toSlug(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Collection *
              </label>
              <select
                required
                value={formState.category_id}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    category_id: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Availability Status
              </label>
              <select
                value={formState.availability}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    availability: e.target.value as DbAvailability,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              >
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Product Image URL / Path
              </label>
              <input
                type="text"
                value={formState.primary_image_url}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    primary_image_url: e.target.value,
                  }))
                }
                placeholder="/images/products/..."
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal">
                Price (optional)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formState.price}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, price: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-charcoal">
                Description
              </label>
              <textarea
                rows={2}
                value={formState.description}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.is_featured}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      is_featured: e.target.checked,
                    }))
                  }
                />
                Featured Product
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.is_active}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      is_active: e.target.checked,
                    }))
                  }
                />
                Active (visible on public website)
              </label>
            </div>
          </div>

          {/* Customisation Options Builder */}
          <CustomisationOptionsBuilder
            options={formState.customisation_options}
            onChange={(next) =>
              setFormState((prev) => ({
                ...prev,
                customisation_options: next,
              }))
            }
          />

          {/* Image Upload & Gallery Management */}
          <div className="space-y-3 rounded-lg border border-border-subtle bg-ivory-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="admin-product-file-upload"
                className="block text-xs font-medium text-charcoal"
              >
                Upload Product Images (JPG, PNG, WebP · max 5 MB each)
              </label>
              {editingId && selectedFiles.length > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={uploadingImages}
                  onClick={() => void handleUploadSelectedForEdit()}
                  className="text-xs"
                >
                  {uploadingImages ? 'Uploading...' : 'Upload Selected Now'}
                </Button>
              )}
            </div>

            <input
              id="admin-product-file-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileSelection}
              className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border file:border-border-subtle file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-charcoal"
            />

            {filePreviews.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {filePreviews.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    className="flex h-20 w-20 items-center justify-center rounded-lg border border-border-subtle bg-surface p-1.5"
                  >
                    <img
                      src={src}
                      alt={`Selected preview ${i + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            )}

            {editingId && productImages.length > 0 && (
              <div className="pt-2">
                <p className="mb-2 text-xs font-medium text-muted">
                  Uploaded Images ({productImages.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {productImages.map((img) => (
                    <div
                      key={img.id}
                      className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface p-2"
                    >
                      <div className="flex aspect-square items-center justify-center bg-ivory-cream p-1">
                        <img
                          src={img.image_url}
                          alt={img.alt_text ?? formState.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
                        {img.is_primary ? (
                          <span className="font-semibold text-sage-green">
                            Primary
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleSetPrimary(img.id)}
                            className="text-charcoal underline"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteImage(img)}
                          className="text-red-700 underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              variant="primary"
              disabled={saving || uploadingImages}
              className="text-sm"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </Button>
          </div>
        </form>
      )}

      {/* Product View Card */}
      {viewingProduct && (
        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading text-2xl font-medium text-charcoal">
                {viewingProduct.name}
              </h3>
              <p className="text-xs text-muted">
                {viewingProduct.categories?.name ?? 'Uncategorised'} ·{' '}
                {formatAvailabilityLabel(viewingProduct.availability)} ·{' '}
                {viewingProduct.is_active ? 'Active' : 'Inactive'}
              </p>
              {viewingProduct.description && (
                <p className="mt-2 text-sm text-muted">
                  {viewingProduct.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setViewingProduct(null)}
              className="text-xs text-muted hover:text-charcoal"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Loading products...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          No products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const imgUrl = getPrimaryProductImage(product);
            return (
              <article
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => openEditForm(product)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openEditForm(product);
                  }
                }}
                className="flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-border-subtle bg-surface transition hover:border-warm-taupe focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-taupe"
              >
                <div>
                  <div className="aspect-square w-full overflow-hidden bg-ivory-cream">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium leading-snug text-charcoal">
                        {product.name}
                      </h3>
                      <span className="shrink-0 rounded-full bg-dusty-rose/70 px-2 py-0.5 text-[11px] font-medium text-charcoal">
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-xs text-muted">
                      {product.categories?.name ?? 'Uncategorised'}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-sm font-semibold text-charcoal">
                        {product.price !== null
                          ? `₹${Number(product.price).toLocaleString('en-IN')}`
                          : 'Price on request'}
                      </span>
                      <span className="rounded-full border border-border-subtle bg-ivory-cream px-2 py-0.5 text-[11px] text-charcoal">
                        {formatAvailabilityLabel(product.availability)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditForm(product);
                    }}
                    className="text-charcoal underline underline-offset-4"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDelete(product);
                    }}
                    className="text-red-700 underline underline-offset-4"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
