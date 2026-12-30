import { supabase } from '@/lib/supabase';

export type DbAvailability = 'in_stock' | 'made_to_order' | 'unavailable';

export type ProductCustomisationOptionType =
  | 'select'
  | 'text'
  | 'textarea'
  | 'number';

export interface ProductCustomisationOption {
  id: string;
  label: string;
  type: ProductCustomisationOptionType;
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface DbCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  banner_image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface DbProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
}

export interface DbProduct {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number | null;
  availability: DbAvailability;
  is_featured: boolean;
  is_active: boolean;
  customisation_options?: ProductCustomisationOption[];
  created_at: string;
  updated_at: string;
  categories?: {
    id: string;
    slug: string;
    name: string;
  } | null;
  product_images?: DbProductImage[];
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string | null;
  banner_image_url: string | null;
  is_active: boolean;
  display_order: number;
}

export interface ProductInput {
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  availability: DbAvailability;
  is_featured: boolean;
  is_active: boolean;
  customisation_options?: ProductCustomisationOption[];
  primary_image_url?: string | null;
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export function formatAvailabilityLabel(availability: DbAvailability): string {
  switch (availability) {
    case 'in_stock':
      return 'In Stock';
    case 'made_to_order':
      return 'Made to Order';
    case 'unavailable':
      return 'Unavailable';
  }
}

export function getPrimaryProductImage(product: DbProduct): string {
  const images = product.product_images ?? [];
  const primary = images.find((img) => img.is_primary) ?? images[0];
  return primary?.image_url ?? '';
}

// ---------------------------------------------------------------------------
// Categories (Collections)
// ---------------------------------------------------------------------------

export async function fetchAllCategories(): Promise<DbCategory[]> {
  const client = getClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbCategory[];
}

export async function fetchActiveCategories(): Promise<DbCategory[]> {
  const client = getClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbCategory[];
}

export async function fetchCategoryBySlug(
  slug: string
): Promise<DbCategory | null> {
  const client = getClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as DbCategory | null) ?? null;
}

export async function createCategory(input: CategoryInput): Promise<DbCategory> {
  const client = getClient();
  const { data, error } = await client
    .from('categories')
    .insert(input)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('A collection with this slug already exists.');
    }
    throw new Error(error.message);
  }
  return data as DbCategory;
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>
): Promise<DbCategory> {
  const client = getClient();
  const { data, error } = await client
    .from('categories')
    .update(input)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('A collection with this slug already exists.');
    }
    throw new Error(error.message);
  }
  return data as DbCategory;
}

const COLLECTION_BANNER_PATHS: Record<string, string> = {
  'flower-bouquets': 'collections/flower-bouquets-cover.png',
  keychains: 'collections/keychains-cover.png',
  'gift-containers': 'collections/gift-containers-cover.png',
  'single-flowers': 'collections/single-flowers-cover.png',
  'table-items': 'collections/table-items-cover.png',
};

const ALLOWED_BANNER_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const MAX_BANNER_SIZE_BYTES = 5 * 1024 * 1024;

export async function uploadCollectionBannerImage(
  file: File,
  categorySlug: string
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  if (!ALLOWED_BANNER_TYPES.has(file.type)) {
    throw new Error(
      'Unsupported file type. Please upload a PNG, JPG, JPEG, or WebP image.'
    );
  }
  if (file.size > MAX_BANNER_SIZE_BYTES) {
    throw new Error('Image exceeds the maximum allowed size of 5 MB.');
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();
  if (sessionError || !session) {
    throw new Error('Admin session is missing. Please sign in again.');
  }

  const cleanSlug = categorySlug.trim().toLowerCase() || 'collection';
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const storagePath =
    COLLECTION_BANNER_PATHS[cleanSlug] ??
    `collections/${cleanSlug}-cover.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    if (uploadError.message.toLowerCase().includes('row-level security')) {
      throw new Error(
        'Upload permission denied. Please ensure you are signed in as an admin.'
      );
    }
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(storagePath);

  return data.publicUrl;
}

export async function deleteCategory(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from('categories').delete().eq('id', id);

  if (error) {
    if (error.code === '23503') {
      throw new Error(
        'Cannot delete this collection because it still has products assigned to it.'
      );
    }
    throw new Error(error.message);
  }
}

// ---------------------------------------------------------------------------
// Products & Product Images
// ---------------------------------------------------------------------------

export async function fetchActiveProductCountsByCategory(): Promise<
  Record<string, number>
> {
  const client = getClient();
  const { data, error } = await client
    .from('products')
    .select('category_id')
    .eq('is_active', true);

  if (error) throw new Error(error.message);
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const id = (row as { category_id?: string }).category_id;
    if (id) {
      counts[id] = (counts[id] ?? 0) + 1;
    }
  }
  return counts;
}

export async function fetchAllProducts(): Promise<DbProduct[]> {
  const client = getClient();
  const { data, error } = await client
    .from('products')
    .select('*, categories(id, slug, name), product_images(*)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbProduct[];
}

export async function fetchActiveProducts(options?: {
  categoryId?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<DbProduct[]> {
  const client = getClient();
  let query = client
    .from('products')
    .select('*, categories(id, slug, name), product_images(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }
  if (options?.featuredOnly) {
    query = query.eq('is_featured', true);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as DbProduct[];
}

export async function fetchActiveProductBySlug(
  slug: string
): Promise<DbProduct | null> {
  const client = getClient();
  const { data, error } = await client
    .from('products')
    .select('*, categories(id, slug, name), product_images(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as DbProduct | null) ?? null;
}

export async function createProduct(input: ProductInput): Promise<DbProduct> {
  const client = getClient();
  const { primary_image_url, ...productFields } = input;

  const { data: created, error } = await client
    .from('products')
    .insert(productFields)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('A product with this slug already exists.');
    }
    throw new Error(error.message);
  }

  const product = created as DbProduct;

  if (primary_image_url?.trim()) {
    const { error: imgError } = await client.from('product_images').insert({
      product_id: product.id,
      image_url: primary_image_url.trim(),
      alt_text: product.name,
      is_primary: true,
      display_order: 0,
    });
    if (imgError) {
      throw new Error(
        `Product created, but saving image failed: ${imgError.message}`
      );
    }
  }

  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<DbProduct> {
  const client = getClient();
  const { primary_image_url, ...productFields } = input;

  const { data: updated, error } = await client
    .from('products')
    .update(productFields)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('A product with this slug already exists.');
    }
    throw new Error(error.message);
  }

  if (primary_image_url !== undefined) {
    const trimmed = primary_image_url?.trim() ?? '';
    await client
      .from('product_images')
      .delete()
      .eq('product_id', id)
      .eq('is_primary', true);

    if (trimmed) {
      const { error: imgError } = await client.from('product_images').insert({
        product_id: id,
        image_url: trimmed,
        alt_text: (updated as DbProduct).name,
        is_primary: true,
        display_order: 0,
      });
      if (imgError) {
        throw new Error(
          `Product updated, but saving image failed: ${imgError.message}`
        );
      }
    }
  }

  return updated as DbProduct;
}

export async function deleteProduct(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
