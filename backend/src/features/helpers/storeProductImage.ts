import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import type { Express } from "express";
import { productImagesBucket, supabaseStorage } from "../../lib/supabase-storage.js";

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function storeProductImage(file: Express.Multer.File) {
  // Check the actual bytes; file.mimetype came from the client.
  const detected = await fileTypeFromBuffer(file.buffer);

  if (!detected || !allowedImageTypes.has(detected.mime)) {
    return { kind: "unsupported_type" as const };
  }

  // Use a generated key, not the client-supplied filename.
  const objectKey = `products/${randomUUID()}.${detected.ext}`;

  const { data, error } = await supabaseStorage.storage
    .from(productImagesBucket)
    .upload(objectKey, file.buffer, {
      contentType: detected.mime,
      upsert: false,
    });

  if (error) throw error;

  return {
    kind: "stored" as const,
    imageKey: data.path,
  };
}