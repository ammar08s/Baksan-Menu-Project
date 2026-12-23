import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Archive, Check, ImagePlus, Pencil, RotateCcw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminCategory, AdminProduct } from "../../admin.types";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ProductUpdatePayload = {
  categoryId: number;
  name: string;
  description: string;
  imageFile: File | null;
};

interface AdminProductCardProps {
  product: AdminProduct;
  categories: AdminCategory[];
  onUpdate: (productId: number, payload: ProductUpdatePayload) => Promise<void>;
  onRequestArchive: (product: AdminProduct) => void;
  onRestore: (product: AdminProduct) => Promise<void>;
}

export function AdminProductCard({
  product,
  categories,
  onUpdate,
  onRequestArchive,
  onRestore,
}: AdminProductCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryId, setCategoryId] = useState(String(product.categoryId));
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isArchived = product.archivedAt !== null;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function resetEditFields() {
    setCategoryId(String(product.categoryId));
    setName(product.name);
    setDescription(product.description);
    setImageFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setEditError(null);
  }

  function handleStartEdit() {
    resetEditFields();
    setActionError(null);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    resetEditFields();
    setIsEditing(false);
  }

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

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setEditError("Yalnızca JPEG, PNG veya WebP görselleri yüklenebilir.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setEditError("Görsel boyutu en fazla 5 MB olabilir.");
      event.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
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
      await onUpdate(product.id, {
        categoryId: parsedCategoryId,
        name: trimmedName,
        description: trimmedDescription,
        imageFile,
      });
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setImageFile(null);
      setIsEditing(false);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Ürün güncellenemedi.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRestoreClick() {
    if (isRestoring) return;
    setIsRestoring(true);
    setActionError(null);

    try {
      await onRestore(product);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Ürün geri yüklenemedi.",
      );
    } finally {
      setIsRestoring(false);
    }
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-5">
        {!isEditing ? (
          <div className="space-y-3">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="size-20 shrink-0 rounded-xl border border-warm-border bg-warm-ivory object-cover sm:size-24"
                />

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-0 bg-baksan-gold/15 px-2.5 py-0.5 text-[11px] font-medium text-cocoa hover:bg-baksan-gold/15">
                      {product.category.name}
                    </Badge>
                    {isArchived ? (
                      <Badge className="border-0 bg-warm-border/70 px-2.5 py-0.5 text-[11px] font-medium text-cocoa/75 hover:bg-warm-border/70">
                        Arşivlenmiş
                      </Badge>
                    ) : (
                      <Badge className="border-0 bg-pistachio/15 px-2.5 py-0.5 text-[11px] font-medium text-pistachio hover:bg-pistachio/15">
                        Aktif
                      </Badge>
                    )}
                  </div>

                  <h3 className="m-0 font-serif text-lg font-semibold text-cocoa">
                    {product.name}
                  </h3>
                  <p className="m-0 text-xs leading-relaxed text-cocoa/75">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleStartEdit}
                  className="h-9 cursor-pointer gap-1.5 rounded-full border-warm-border bg-warm-ivory/60 px-3.5 text-xs font-medium text-cocoa hover:bg-warm-border/40"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Düzenle
                </Button>

                {isArchived ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isRestoring}
                    aria-busy={isRestoring}
                    onClick={handleRestoreClick}
                    className="h-9 cursor-pointer gap-1.5 rounded-full border-pistachio/40 px-3.5 text-xs font-medium text-pistachio hover:bg-pistachio/10"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    {isRestoring ? "Geri yükleniyor..." : "Geri yükle"}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onRequestArchive(product)}
                    className="h-9 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 px-3.5 text-xs font-medium text-baksan-red hover:bg-baksan-red/10"
                  >
                    <Archive className="size-3.5" aria-hidden="true" />
                    Arşivle
                  </Button>
                )}
              </div>
            </div>

            {actionError && (
              <p role="alert" className="m-0 text-xs text-baksan-red">
                {actionError}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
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
                <select
                  id={`product-category-${product.id}`}
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setEditError(null);
                  }}
                  className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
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
                onClick={handleCancelEdit}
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
        )}
      </CardContent>
    </Card>
  );
}
