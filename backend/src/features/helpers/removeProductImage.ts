import {
  productImagesBucket,
  supabaseStorage,
} from "../../lib/supabase-storage.js";

export async function removeProductImage(imageKey: string): Promise<void> {
  const { error } = await supabaseStorage.storage
    .from(productImagesBucket)
    .remove([imageKey]);

  if (error) {
    throw error;
  }
}