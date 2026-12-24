export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/**
 * Validates that an uploaded product image matches the backend's allowed
 * MIME types and 5 MB limit. Returns an error message or null when valid.
 */
export function validateProductImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Yalnızca JPEG, PNG veya WebP görselleri yüklenebilir.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Görsel boyutu en fazla 5 MB olabilir.";
  }

  return null;
}
