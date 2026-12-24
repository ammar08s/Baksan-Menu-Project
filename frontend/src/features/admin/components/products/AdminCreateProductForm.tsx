import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminCategory } from "../../admin.types";
import { validateProductImageFile } from "./productImageValidation";

interface AdminCreateProductFormProps {
  categories: AdminCategory[];
  onCreate: (formData: FormData) => Promise<void>;
}

export function AdminCreateProductForm({
  categories,
  onCreate,
}: AdminCreateProductFormProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveCategoryId =
    selectedCategoryId ||
    (categories.length > 0 ? String(categories[0].id) : "");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setCreateError(null);

    if (!file) {
      setImageFile(null);
      return;
    }

    const validationError = validateProductImageFile(file);
    if (validationError) {
      setCreateError(validationError);
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setImageFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;

    const parsedCategoryId = Number(effectiveCategoryId);
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      setCreateError("Lütfen bir kategori seçin.");
      return;
    }
    if (!trimmedName) {
      setCreateError("Lütfen geçerli bir ürün adı girin.");
      return;
    }
    if (!trimmedDescription) {
      setCreateError("Lütfen ürün açıklaması girin.");
      return;
    }
    if (!imageFile) {
      setCreateError("Ürün oluşturmak için bir görsel seçmelisiniz.");
      return;
    }

    setCreateError(null);
    setCreating(true);

    try {
      const formData = new FormData();
      formData.append("categoryId", String(parsedCategoryId));
      formData.append("name", trimmedName);
      formData.append("description", trimmedDescription);
      formData.append("image", imageFile);

      await onCreate(formData);

      setName("");
      setDescription("");
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Ürün oluşturulurken bir hata oluştu.",
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-5">
        <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
          YENİ ÜRÜN
        </p>
        <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-cocoa">
          Ürün Oluştur
        </h2>
        <p className="m-0 mt-1 text-xs text-cocoa/70">
          Yeni ürünler merkezi kataloğa eklenir. Şubeler kendi menülerinde fiyat
          belirleyip yayına alabilir.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="new-product-name"
                className="block text-xs font-medium text-cocoa"
              >
                Ürün adı
              </label>
              <input
                id="new-product-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setCreateError(null);
                }}
                placeholder="Örn. Fıstıklı Baklava"
                className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-product-category"
                className="block text-xs font-medium text-cocoa"
              >
                Kategori
              </label>
              <select
                id="new-product-category"
                name="categoryId"
                required
                value={effectiveCategoryId}
                onChange={(e) => {
                  setSelectedCategoryId(e.target.value);
                  setCreateError(null);
                }}
                disabled={categories.length === 0}
                className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60"
              >
                {categories.length === 0 ? (
                  <option value="">Önce kategori oluşturun</option>
                ) : (
                  <>
                    <option value="">Kategori seçin</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="new-product-description"
              className="block text-xs font-medium text-cocoa"
            >
              Açıklama
            </label>
            <textarea
              id="new-product-description"
              name="description"
              rows={2}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setCreateError(null);
              }}
              placeholder="Ürünün kısa açıklaması..."
              className="w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 py-2 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <label
                htmlFor="new-product-image"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-warm-border bg-warm-ivory/70 px-3.5 py-2 text-xs font-medium text-cocoa hover:bg-warm-border/40"
              >
                <ImagePlus className="size-3.5" aria-hidden="true" />
                {imageFile ? imageFile.name : "Ürün görseli seç"}
              </label>
              <input
                ref={fileInputRef}
                id="new-product-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
              <p className="m-0 text-[11px] text-cocoa/60">
                Zorunlu • JPEG, PNG veya WebP (maks. 5 MB)
              </p>
            </div>

            <Button
              type="submit"
              disabled={creating || categories.length === 0}
              aria-busy={creating}
              className="h-10 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {creating ? "Oluşturuluyor..." : "Ürün ekle"}
            </Button>
          </div>
        </form>

        {createError && (
          <p role="alert" className="m-0 mt-2.5 text-xs text-baksan-red">
            {createError}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
