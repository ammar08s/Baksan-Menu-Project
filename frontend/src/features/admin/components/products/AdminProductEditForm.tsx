import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminCategory, AdminProduct } from "../../admin.types";
import { validateProductImageFile } from "./productImageValidation";

export type ProductUpdatePayload = {
  categoryId: number;
  name: string;
  description: string;
  imageFile: File | null;
};

interface AdminProductEditFormProps {
  product: AdminProduct;
  categories: AdminCategory[];
  onSave: (productId: number, payload: ProductUpdatePayload) => Promise<void>;
  onCancel: () => void;
}

export function AdminProductEditForm({
  product,
  categories,
  onSave,
  onCancel,
}: AdminProductEditFormProps) {
  const [categoryId, setCategoryId] = useState(String(product.categoryId));
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setEditError(null);

    if (!file) {
      setImageFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      return;
    }

    const validationError = validateProductImageFile(file);
    if (validationError) {
      setEditError(validationError);
      event.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const parsedCategoryId = Number(categoryId);

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      setEditError("Lütfen geçerli bir kategori seçin.");
      return;
    }
    if (!trimmedName) {
      setEditError("Ürün adı boş olamaz.");
      return;
    }
    if (!trimmedDescription) {
      setEditError("Ürün açıklaması boş olamaz.");
      return;
    }

    setIsSaving(true);
    setEditError(null);

    try {
      await onSave(product.id, {
        categoryId: parsedCategoryId,
        name: trimmedName,
        description: trimmedDescription,
        imageFile,
      });
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Ürün güncellenemedi.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor={`product-name-${product.id}`}
            className="block text-xs font-medium text-cocoa"
          >
            Ürün adı
          </label>
          <input
            id={`product-name-${product.id}`}
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setEditError(null);
            }}
            className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`product-category-${product.id}`}
            className="block text-xs font-medium text-cocoa"
          >
            Kategori
          </label>
          <Select
            value={categoryId}
            onValueChange={(value) => {
              setCategoryId(value);
              setEditError(null);
            }}
          >
            <SelectTrigger id={`product-category-${product.id}`}>
              <SelectValue placeholder="Kategori seçin" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`product-desc-${product.id}`}
          className="block text-xs font-medium text-cocoa"
        >
          Açıklama
        </label>
        <textarea
          id={`product-desc-${product.id}`}
          rows={2}
          required
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setEditError(null);
          }}
          className="w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 py-2 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <img
          src={previewUrl ?? product.imageUrl}
          alt={name || product.name}
          className="size-16 rounded-xl border border-warm-border bg-warm-ivory object-cover"
        />
        <div className="space-y-1">
          <label
            htmlFor={`product-image-${product.id}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-warm-border bg-warm-ivory/70 px-3.5 py-2 text-xs font-medium text-cocoa hover:bg-warm-border/40"
          >
            <ImagePlus className="size-3.5" aria-hidden="true" />
            {imageFile ? "Görseli değiştir" : "Yeni görsel seç (isteğe bağlı)"}
          </label>
          <input
            id={`product-image-${product.id}`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          <p className="m-0 text-[11px] text-cocoa/60">
            {imageFile
              ? `Seçili: ${imageFile.name}`
              : "JPEG, PNG veya WebP (maks. 5 MB)"}
          </p>
        </div>
      </div>

      {editError && (
        <p role="alert" className="m-0 text-xs text-baksan-red">
          {editError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onCancel}
          className="h-9 cursor-pointer gap-1.5 rounded-full border-warm-border bg-warm-ivory/60 px-3.5 text-xs font-medium text-cocoa hover:bg-warm-border/40"
        >
          <X className="size-3.5" aria-hidden="true" />
          İptal
        </Button>

        <Button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className="h-9 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-4 text-xs font-medium text-white hover:bg-baksan-red-pressed"
        >
          <Check className="size-3.5" aria-hidden="true" />
          {isSaving ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
