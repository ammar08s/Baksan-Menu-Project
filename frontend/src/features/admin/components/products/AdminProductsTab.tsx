import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Archive, ImagePlus, Plus } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminCategory, AdminProduct } from "../../admin.types";
import {
  AdminProductCard,
  type ProductUpdatePayload,
} from "./AdminProductCard";

type ProductsStatus = "loading" | "success" | "error";
type ProductStatusFilter = "all" | "active" | "archived";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function AdminProductsTab() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [status, setStatus] = useState<ProductsStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");

  const [newCategoryId, setNewCategoryId] = useState("");
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [productToArchive, setProductToArchive] = useState<AdminProduct | null>(
    null,
  );
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProductsAndCategories() {
      // TODO: Fetch GET /admin/catalog/products and GET /admin/catalog/categories in parallel
      // using { signal: controller.signal }
      // On success: setProducts, setCategories, setStatus("success"), and default newCategoryId if empty
      // On cancel: return; otherwise setStatus("error")
      void controller;
      setProducts([]);
      setCategories([]);
      setStatus("success");
    }

    loadProductsAndCategories();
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

  function handleNewImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setCreateError(null);

    if (!file) {
      setNewImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setCreateError("Yalnızca JPEG, PNG veya WebP görselleri yüklenebilir.");
      event.target.value = "";
      setNewImageFile(null);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setCreateError("Görsel boyutu en fazla 5 MB olabilir.");
      event.target.value = "";
      setNewImageFile(null);
      return;
    }

    setNewImageFile(file);
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;

    const parsedCategoryId = Number(newCategoryId);
    const trimmedName = newName.trim();
    const trimmedDescription = newDescription.trim();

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
    if (!newImageFile) {
      setCreateError("Ürün oluşturmak için bir görsel seçmelisiniz.");
      return;
    }

    setCreateError(null);
    setCreating(true);

    try {
      // TODO: Build FormData with categoryId, name, description, and image
      // POST /admin/catalog/products -> append res.data.product & sort by category.sortOrder then name
      // Clear newName, newDescription, newImageFile, and fileInputRef.current.value = ""
      setCreateError("Henüz API bağlantısı eklenmedi.");
    } finally {
      setCreating(false);
    }
  }

  const handleUpdateProduct = useCallback(
    async (productId: number, payload: ProductUpdatePayload) => {
      // TODO: PATCH /admin/catalog/products/:productId
      // If payload.imageFile is present, send FormData; otherwise send JSON
      // Update matching product in state & re-sort; throw Error(..., { cause: err }) on error
      void productId;
      void payload;
      throw new Error("Henüz API bağlantısı eklenmedi.");
    },
    [],
  );

  const handleRequestArchive = useCallback((product: AdminProduct) => {
    setArchiveError(null);
    setProductToArchive(product);
  }, []);

  async function handleConfirmArchive() {
    if (!productToArchive || archiving) return;

    setArchiving(true);
    setArchiveError(null);

    try {
      // TODO: POST /admin/catalog/products/:productId/archive
      // Update archivedAt on matching product in state and close modal
      setArchiveError("Henüz API bağlantısı eklenmedi.");
    } finally {
      setArchiving(false);
    }
  }

  const handleRestoreProduct = useCallback(async (product: AdminProduct) => {
    // TODO: POST /admin/catalog/products/:productId/restore
    // Set archivedAt: null on matching product in state; throw Error(..., { cause: err }) on failure
    void product;
    throw new Error("Henüz API bağlantısı eklenmedi.");
  }, []);

  return (
    <div className="space-y-6">
      {/* Create product form */}
      <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
        <CardContent className="p-5">
          <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
            YENİ ÜRÜN
          </p>
          <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-cocoa">
            Ürün Oluştur
          </h2>
          <p className="m-0 mt-1 text-xs text-cocoa/70">
            Yeni ürünler merkezi kataloğa eklenir. Şubeler kendi menülerinde
            fiyat belirleyip yayına alabilir.
          </p>

          <form onSubmit={handleCreateProduct} className="mt-4 space-y-3.5">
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
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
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
                  value={newCategoryId}
                  onChange={(e) => {
                    setNewCategoryId(e.target.value);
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
                value={newDescription}
                onChange={(e) => {
                  setNewDescription(e.target.value);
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
                  {newImageFile ? newImageFile.name : "Ürün görseli seç"}
                </label>
                <input
                  ref={fileInputRef}
                  id="new-product-image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleNewImageChange}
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
