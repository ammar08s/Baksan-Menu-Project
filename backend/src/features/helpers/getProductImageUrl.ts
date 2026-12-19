import { productImagesBucket, supabaseStorage } from "../../lib/supabase-storage.js";

// Product photos are public menu content; the bucket must allow public reads.
export function getProductImageUrl(imageKey: string): string {
  const { data } = supabaseStorage.storage
    .from(productImagesBucket)
    .getPublicUrl(imageKey);

  return data.publicUrl;
}