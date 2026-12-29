import { supabase } from '@/lib/supabase';
import type { DbProductImage } from '@/services/catalogueService';

export const PRODUCT_IMAGES_BUCKET = 'product-images';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

function getClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export function validateProductImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return `"${file.name}" has an unsupported format. Please use JPG, PNG, or WebP.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB maximum file size.`;
  }
  return null;
}

function extractStoragePathFromUrl(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

export async function fetchProductImages(
  productId: string
): Promise<DbProductImage[]> {
  const client = getClient();
  const { data, error } = await client
    .from('product_images')
    .select('*')
    .eq('product_id', productId)
    .order('is_primary', { ascending: false })
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbProductImage[];
}

export async function uploadProductImage(
  productId: string,
  productName: string,
  file: File,
  isPrimary = false
): Promise<DbProductImage> {
  const validationError = validateProductImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const client = getClient();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const uniqueName = `${crypto.randomUUID()}.${ext}`;
  const storagePath = `products/${productId}/${uniqueName}`;

  const { error: uploadError } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data: urlData } = client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(storagePath);

  if (isPrimary) {
    await client
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId);
  }

  const { data: inserted, error: dbError } = await client
    .from('product_images')
    .insert({
      product_id: productId,
      image_url: urlData.publicUrl,
      alt_text: productName,
      is_primary: isPrimary,
      display_order: 0,
    })
    .select('*')
    .single();

  if (dbError) {
    // Clean up orphaned storage file if DB insert fails
    await client.storage.from(PRODUCT_IMAGES_BUCKET).remove([storagePath]);
    throw new Error(`Saving image record failed: ${dbError.message}`);
  }

  return inserted as DbProductImage;
}

export async function uploadMultipleProductImages(
  productId: string,
  productName: string,
  files: File[],
  existingCount: number
): Promise<DbProductImage[]> {
  const uploaded: DbProductImage[] = [];
  for (let i = 0; i < files.length; i++) {
    const shouldBePrimary = existingCount === 0 && i === 0;
    const record = await uploadProductImage(
      productId,
      productName,
      files[i],
      shouldBePrimary
    );
    uploaded.push(record);
  }
  return uploaded;
}

export async function setPrimaryProductImage(
  productId: string,
  imageId: string
): Promise<void> {
  const client = getClient();
  const { error: resetError } = await client
    .from('product_images')
    .update({ is_primary: false })
    .eq('product_id', productId);

  if (resetError) throw new Error(resetError.message);

  const { error: setError } = await client
    .from('product_images')
    .update({ is_primary: true })
    .eq('id', imageId)
    .eq('product_id', productId);

  if (setError) throw new Error(setError.message);
}

export async function deleteProductImage(image: DbProductImage): Promise<void> {
  const client = getClient();
  const storagePath = extractStoragePathFromUrl(image.image_url);

  if (storagePath) {
    const { error: storageError } = await client.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove([storagePath]);
    if (storageError) {
      throw new Error(`Storage delete failed: ${storageError.message}`);
    }
  }

  const { error: dbError } = await client
    .from('product_images')
    .delete()
    .eq('id', image.id);

  if (dbError) throw new Error(dbError.message);
}

export async function cleanupProductStorageImages(
  product: { id: string; product_images?: DbProductImage[] }
): Promise<void> {
  const images = product.product_images ?? [];
  const paths = images
    .map((img) => extractStoragePathFromUrl(img.image_url))
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;

  const client = getClient();
  const { error } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .remove(paths);

  if (error) {
    throw new Error(`Failed to clean up product images: ${error.message}`);
  }
}
