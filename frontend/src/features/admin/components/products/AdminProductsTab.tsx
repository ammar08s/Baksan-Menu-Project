import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Archive } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type {
  AdminCategoriesResponse,
  AdminCategory,
  AdminProduct,
  AdminProductsResponse,
  ProductMutationResponse,
} from "../../admin.types";
import { AdminCreateProductForm } from "./AdminCreateProductForm";
import {
  AdminProductCard,
  type ProductUpdatePayload,
} from "./AdminProductCard";

type ProductsStatus = "loading" | "success" | "error";
type ProductStatusFilter = "all" | "active" | "archived";

function sortProducts(list: AdminProduct[]): AdminProduct[] {
  return [...list].sort(
    (a, b) => 
      a.category.sortOrder - b.category.sortOrder ||
      a.name.localeCompare(b.name, "tr"), 
  )
}

function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string}>(err)) {
    const status = err.response?.status
    const serverMessage = err.response?.data?.message;
    if (serverMessage) return serverMessage
    if (status === 400) return "Geçersiz ürün bilgileri. Lütfen alanları kontrol edin.";
    if (status === 404) return "Seçilen kategori veya kaynak bulunamadı.";
  }
  return fallback
}

export default function AdminProductsTab() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [status, setStatus] = useState<ProductsStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");

  const [productToArchive, setProductToArchive] = useState<AdminProduct | null>(
    null,
  );
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProductsAndCategories() {
      setStatus("loading");

      try {
        const [productRes, categoriesRes] = await Promise.all([
          api.get<AdminProductsResponse>("/admin/catalog/products", {
            signal: controller.signal,
          }),
          api.get<AdminCategoriesResponse>("/admin/catalog/categories", {
            signal: controller.signal,
          }),
        ]);

        const nextCategories = categoriesRes.data.categories ?? [];
        const nextProducts = productRes.data.products ?? [];

        setProducts(sortProducts(nextProducts));
        setCategories(nextCategories);
        setStatus("success");
      } catch (err) {
        if (axios.isCancel(err)) {
          return;
        }
        setStatus("error");
      }
    }

    void loadProductsAndCategories();
    return () => controller.abort();
  }, [retryCount]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (statusFilter === "active" && product.archivedAt !== null) return false;
      if (statusFilter === "archived" && product.archivedAt === null) {
        return false;
      }
      if (categoryFilter !== "all" && product.categoryId !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [products, statusFilter, categoryFilter]);

  const handleCreateProduct = useCallback(async (formData: FormData) => {
    try {
      const res = await api.post<ProductMutationResponse>(
        "/admin/catalog/products",
        formData,
      );
      setProducts((prev) => sortProducts([...prev, res.data.product]));
    } catch (err) {
      throw new Error(
        getApiErrorMessage(err, "Ürün oluşturulurken bir hata oluştu."),
        { cause: err },
      );
    }
  }, []);

  const handleUpdateProduct = useCallback(
    async (productId: number, payload: ProductUpdatePayload) => {
      try {
        let body: FormData | {
          categoryId: number;
          name: string;
          description: string;
        }

        if (payload.imageFile) {
          const formData = new FormData();
          formData.append("categoryId", String(payload.categoryId));
          formData.append("name", payload.name);
          formData.append("description", payload.description);
          formData.append("image", payload.imageFile);
          body = formData;
        } else {
          body = {
            categoryId: payload.categoryId,
            name: payload.name,
            description: payload.description,
          };
        }

        const res = await api.patch<ProductMutationResponse>(`/admin/catalog/products/${productId}`, body)

        setProducts((prev) => 
          sortProducts(prev.map((item) => item.id === productId ? res.data.product : item)));
      } catch (err) {
        throw new Error(getApiErrorMessage(err, "Ürün güncellenemedi."), {
          cause: err
        })
      }
    },
    [],
  );

  const handleRequestArchive = useCallback((product: AdminProduct) => {
    setArchiveError(null);
    setProductToArchive(product);
  }, []);

  async function handleConfirmArchive() {
    if (!productToArchive || archiving) return;

    const targetId = productToArchive.id
    setArchiving(true);
    setArchiveError(null);

    try {
      await api.post(`/admin/catalog/products/${targetId}/archive`)

      const archivedAt = new Date().toISOString()
      setProducts((prev) => 
        prev.map((item) => 
          item.id === targetId ? { ...item, archivedAt } : item))
      setProductToArchive(null)
    } catch (err) {
      setArchiveError(getApiErrorMessage(err, "Ürün arşivlenemedi."))
    } finally {
      setArchiving(false);
    }
  }

  const handleRestoreProduct = useCallback(async (product: AdminProduct) => {
    try {
      await api.post(`/admin/catalog/products/${product.id}/restore`)

      setProducts((prev) => 
        prev.map((item) => 
          item.id === product.id ? {...item, archivedAt: null} : item))
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Ürün geri yüklenemedi."), {
        cause: err
      });
    }
  }, []);

  return (
    <div className="space-y-6">
      <AdminCreateProductForm
        categories={categories}
        onCreate={handleCreateProduct}
      />

      {/* Filters & Products list */}
      <section aria-label="Ürünler listesi" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="m-0 font-serif text-xl font-semibold text-cocoa">
              Ürünler
            </h2>
            {status === "success" && (
              <span className="text-xs text-cocoa/60">
                {filteredProducts.length} / {products.length} ürün
              </span>
            )}
          </div>

          {status === "success" && products.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-warm-border bg-menu-card p-1">
                {(
                  [
                    { id: "all", label: "Tümü" },
                    { id: "active", label: "Aktif" },
                    { id: "archived", label: "Arşiv" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      statusFilter === item.id
                        ? "bg-baksan-red text-white"
                        : "text-cocoa/75 hover:text-cocoa"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Kategoriye göre filtrele"
                value={categoryFilter === "all" ? "all" : String(categoryFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setCategoryFilter(val === "all" ? "all" : Number(val));
                }}
                className="h-8 rounded-full border border-warm-border bg-menu-card px-3 text-xs text-cocoa focus-visible:border-ring focus-visible:outline-none"
              >
                <option value="all">Tüm kategoriler</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {status === "loading" && (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl border border-warm-border bg-menu-card"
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
              Ürünler yüklenemedi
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

        {status === "success" && products.length === 0 && (
          <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
            <p className="m-0 font-serif text-lg font-semibold text-cocoa">
              Henüz ürün bulunmuyor
            </p>
            <p className="m-0 mt-1 text-xs text-cocoa/70">
              Yukarıdaki formdan ilk ürünü ekleyebilirsiniz.
            </p>
          </div>
        )}

        {status === "success" &&
          products.length > 0 &&
          filteredProducts.length === 0 && (
            <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
              <p className="m-0 font-serif text-lg font-semibold text-cocoa">
                Filtreye uyan ürün bulunamadı
              </p>
              <p className="m-0 mt-1 text-xs text-cocoa/70">
                Farklı bir kategori veya durum filtresi deneyin.
              </p>
            </div>
          )}

        {status === "success" &&
          filteredProducts.map((product) => (
            <AdminProductCard
              key={product.id}
              product={product}
              categories={categories}
              onUpdate={handleUpdateProduct}
              onRequestArchive={handleRequestArchive}
              onRestore={handleRestoreProduct}
            />
          ))}
      </section>

      <ConfirmModal
        open={productToArchive !== null}
        title={`${productToArchive?.name ?? "Bu ürün"} arşivlensin mi?`}
        description="Arşivlenen ürün tüm şube menülerinden gizlenir, ancak şube fiyatları ve stok ayarları korunur."
        icon={<Archive className="size-5" />}
        confirmLabel="Arşivle"
        confirmingLabel="Arşivleniyor..."
        isConfirming={archiving}
        error={archiveError}
        onCancel={() => {
          if (!archiving) setProductToArchive(null);
        }}
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
}
