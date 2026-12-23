import { useCallback, useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import type {
  AdminCategoriesResponse,
  AdminCategory,
  CategoryMutationResponse,
} from "../../admin.types";
import { AdminCategoryCard } from "./AdminCategoryCard";

type CategoriesStatus = "loading" | "success" | "error";

function sortCategories(list: AdminCategory[]): AdminCategory[] {
  return [...list].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "tr"),
  );
}

export default function AdminCategoriesTab() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [status, setStatus] = useState<CategoriesStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [newName, setNewName] = useState("");
  const [newSortOrder, setNewSortOrder] = useState("1");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [categoryToDelete, setCategoryToDelete] =
    useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const res = await api.get<AdminCategoriesResponse>(
          "/admin/catalog/categories",
          { signal: controller.signal },
        );
        setCategories(res.data.categories);
        setStatus("success");
      } catch (err) {
        if (axios.isCancel(err)) return;
        setStatus("error");
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [retryCount]);

  async function handleCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;

    const trimmedName = newName.trim();
    const parsedOrder = Number(newSortOrder);

    if (!trimmedName) {
      setCreateError("Lütfen geçerli bir kategori adı girin.");
      return;
    }

    if (!Number.isInteger(parsedOrder)) {
      setCreateError("Sıra numarası tam sayı olmalıdır.");
      return;
    }

    setCreateError(null);
    setCreating(true);

    try {
      const res = await api.post<CategoryMutationResponse>(
        "/admin/catalog/categories",
        { name: trimmedName, sortOrder: parsedOrder },
      );
      setCategories((prev) => sortCategories([...prev, res.data.category]));
      setNewName("");
      setNewSortOrder(String(res.data.category.sortOrder + 1));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setCreateError("Kategori adı veya sıra numarası geçersiz.");
      } else {
        setCreateError("Kategori oluşturulamadı. Lütfen tekrar deneyin.");
      }
    } finally {
      setCreating(false);
    }
  }

  const handleUpdateCategory = useCallback(
    async (
      categoryId: number,
      payload: { name: string; sortOrder: number },
    ) => {
      try {
        const res = await api.patch<CategoryMutationResponse>(
          `/admin/catalog/categories/${categoryId}`,
          payload,
        );
        setCategories((prev) =>
          sortCategories(
            prev.map((cat) =>
              cat.id === categoryId ? res.data.category : cat,
            ),
          ),
        );
      } catch (err) {
        if (axios.isAxiosError(err)) {
          const statusCode = err.response?.status;
          if (statusCode === 404) {
            throw new Error("Kategori bulunamadı.", { cause: err });
          }
          if (statusCode === 400) {
            throw new Error("Kategori adı veya sıra numarası geçersiz.", {
              cause: err,
            });
          }
        }
        throw new Error("Kategori güncellenemedi. Lütfen tekrar deneyin.", {
          cause: err,
        });
      }
    },
    [],
  );

  const handleRequestDelete = useCallback((category: AdminCategory) => {
    setDeleteError(null);
    setCategoryToDelete(category);
  }, []);

  async function handleConfirmDelete() {
    if (!categoryToDelete || deleting) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const targetId = categoryToDelete.id;
      await api.delete(`/admin/catalog/categories/${targetId}`);
      setCategories((prev) => prev.filter((cat) => cat.id !== targetId));
      setCategoryToDelete(null);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status;
        if (statusCode === 409) {
          setDeleteError(
            "Bu kategori aktif veya arşivlenmiş ürünlerde kullanılıyor. Silmeden önce ürünleri başka bir kategoriye taşıyın.",
          );
          return;
        }
        if (statusCode === 404) {
          setDeleteError("Kategori bulunamadı.");
          return;
        }
      }
      setDeleteError("Kategori silinemedi. Lütfen tekrar deneyin.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Create category form */}
      <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
        <CardContent className="p-5">
          <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
            YENİ KATEGORİ
          </p>
          <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-cocoa">
            Kategori Oluştur
          </h2>
          <p className="m-0 mt-1 text-xs text-cocoa/70">
            Kategoriler tüm şube menülerinde sıra numarasına göre listelenir.
          </p>

          <form
            onSubmit={handleCreateCategory}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_130px_auto] sm:items-end"
          >
            <div className="space-y-1">
              <label
                htmlFor="new-category-name"
                className="block text-xs font-medium text-cocoa"
              >
                Kategori adı
              </label>
              <input
                id="new-category-name"
                name="name"
                type="text"
                required
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setCreateError(null);
                }}
                placeholder="Örn. Baklavalar"
                className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-category-sort"
                className="block text-xs font-medium text-cocoa"
              >
                Sıra no
              </label>
              <input
                id="new-category-sort"
                name="sortOrder"
                type="number"
                step={1}
                required
                value={newSortOrder}
                onChange={(e) => {
                  setNewSortOrder(e.target.value);
                  setCreateError(null);
                }}
                className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>

            <Button
              type="submit"
              disabled={creating}
              aria-busy={creating}
              className="h-10 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {creating ? "Oluşturuluyor..." : "Kategori ekle"}
            </Button>
          </form>

          {createError && (
            <p role="alert" className="m-0 mt-2.5 text-xs text-baksan-red">
              {createError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Categories list */}
      <section aria-label="Kategoriler listesi" className="space-y-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="m-0 font-serif text-xl font-semibold text-cocoa">
            Kategoriler
          </h2>
          {status === "success" && (
            <span className="text-xs text-cocoa/60">
              {categories.length} kategori
            </span>
          )}
        </div>

        {status === "loading" && (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-2xl border border-warm-border bg-menu-card"
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center"
          >
            <p className="m-0 font-serif text-lg font-semibold text-cocoa">
              Kategoriler yüklenemedi
            </p>
            <p className="m-0 mt-1 text-xs text-cocoa/70">
              Bir hata oluştu. Lütfen tekrar deneyin.
            </p>
            <Button
              type="button"
              onClick={() => {
                setStatus("loading");
                setRetryCount((c) => c + 1);
              }}
              className="mt-4 h-10 cursor-pointer rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              Tekrar dene
            </Button>
          </div>
        )}

        {status === "success" && categories.length === 0 && (
          <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
            <p className="m-0 font-serif text-lg font-semibold text-cocoa">
              Henüz kategori bulunmuyor
            </p>
            <p className="m-0 mt-1 text-xs text-cocoa/70">
              Yukarıdaki formdan ilk kategoriyi oluşturabilirsiniz.
            </p>
          </div>
        )}

        {status === "success" &&
          categories.map((category) => (
            <AdminCategoryCard
              key={category.id}
              category={category}
              onUpdate={handleUpdateCategory}
              onRequestDelete={handleRequestDelete}
            />
          ))}
      </section>

      <ConfirmModal
        open={categoryToDelete !== null}
        title={`${categoryToDelete?.name ?? "Bu kategori"} silinsin mi?`}
        description="Bu işlem geri alınamaz. Kategoriye bağlı aktif veya arşivlenmiş ürün varsa silme işlemi engellenir."
        icon={<Trash2 className="size-5" />}
        confirmLabel="Sil"
        confirmingLabel="Siliniyor..."
        isConfirming={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) setCategoryToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
