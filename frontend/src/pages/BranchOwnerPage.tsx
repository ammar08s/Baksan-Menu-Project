import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthContext";
import { extractCategoriesFromProducts } from "@/features/menu/helpers/extractCategories";
import LogoutConfirmModal from "@/features/owner/components/LogoutConfirmModal";
import OwnerHeader from "@/features/owner/components/OwnerHeader";
import OwnerMenuFilters, {
  type ProductFilterStatus,
} from "@/features/owner/components/OwnerMenuFilters";
import OwnerProductCard from "@/features/owner/components/OwnerProductCard";
import type {
  BranchMenuProduct,
  BranchSettings,
  OwnerBranch,
  OwnerMenuResponse,
} from "@/features/owner/owner.types";
import { api } from "@/lib/api";

type OwnerMenuStatus = "loading" | "success" | "error";

export default function BranchOwnerPage() {
  const { user, logout } = useAuth();
  const [branch, setBranch] = useState<OwnerBranch | null>(null);
  const [products, setProducts] = useState<BranchMenuProduct[]>([]);
  const [status, setStatus] = useState<OwnerMenuStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ProductFilterStatus>("all");

  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleProductUpdated = useCallback(
    (productId: number, result: BranchSettings) => {
      setProducts((prev) =>
        prev.map((product) =>
          product.id === productId
            ? { ...product, branchSettings: result }
            : product,
        ),
      );
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadOwnerMenu() {
      try {
        const res = await api.get<OwnerMenuResponse>("/owner/menu", {
          signal: controller.signal,
        });
        setBranch(res.data.branch);
        setProducts(res.data.products);
        setStatus("success");
      } catch (err) {
        if (axios.isCancel(err)) {
          return;
        }
        setStatus("error");
      }
    }

    loadOwnerMenu();
    return () => controller.abort();
  }, [retryCount]);

  const orderedCategories = useMemo(
    () => extractCategoriesFromProducts(products),
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedCategory !== null && product.category.id !== selectedCategory) {
        return false;
      }

      const settings = product.branchSettings;
      const isListed = Boolean(settings?.isListed);
      const isAvailable = Boolean(settings?.isAvailable);

      switch (statusFilter) {
        case "listed":
          return isListed;
        case "available":
          return isListed && isAvailable;
        case "unavailable":
          return isListed && !isAvailable;
        case "unlisted":
          return !isListed;
        case "all":
        default:
          return true;
      }
    });
  }, [products, selectedCategory, statusFilter]);

  const groupedSections = useMemo(() => {
    return orderedCategories
      .map((category) => ({
        category,
        items: filteredProducts
          .filter((product) => product.category.id === category.id)
          .sort((a, b) => a.name.localeCompare(b.name, "tr")),
      }))
      .filter((section) => section.items.length > 0);
  }, [orderedCategories, filteredProducts]);

  async function handleConfirmLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setIsLogoutOpen(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-warm-ivory text-cocoa">
      <OwnerHeader
        branch={branch}
        userEmail={user?.email}
        onLogoutClick={() => setIsLogoutOpen(true)}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <p className="m-0 mb-5 text-xs leading-relaxed text-cocoa/75">
          Şubenizde sunacağınız ürünleri ekleyin, fiyatlarını ve stok
          durumlarını güncelleyin. Kaydedilen değişiklikler müşteri menüsüne
          anında yansır.
        </p>

        {status === "loading" && (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl border border-warm-border bg-menu-card"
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
              Menü yüklenemedi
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
              Merkez tarafından ürün eklendiğinde burada listelenecektir.
            </p>
          </div>
        )}

        {status === "success" && products.length > 0 && (
          <>
            <OwnerMenuFilters
              categories={orderedCategories}
              selectedCategory={selectedCategory}
              statusFilter={statusFilter}
              onSelectCategory={setSelectedCategory}
              onSelectStatus={setStatusFilter}
            />

            {groupedSections.length === 0 ? (
              <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
                <p className="m-0 font-serif text-lg font-semibold text-cocoa">
                  Filtreye uygun ürün yok
                </p>
                <p className="m-0 mt-1 text-xs text-cocoa/70">
                  Seçili kategori veya durum filtresini değiştirerek diğer
                  ürünleri görebilirsiniz.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory(null);
                    setStatusFilter("all");
                  }}
                  className="mt-4 h-9 cursor-pointer rounded-full border-warm-border px-4 text-xs font-medium text-cocoa hover:bg-warm-border/40"
                >
                  Filtreleri temizle
                </Button>
              </div>
            ) : (
              <div className="space-y-8">
                {groupedSections.map(({ category, items }) => (
                  <section
                    key={category.id}
                    aria-labelledby={`owner-category-${category.id}`}
                  >
                    <div className="mb-3 flex items-baseline justify-between">
                      <h2
                        id={`owner-category-${category.id}`}
                        className="m-0 font-serif text-xl font-semibold text-cocoa"
                      >
                        {category.name}
                      </h2>
                      <span className="text-xs text-cocoa/60">
                        {items.length} ürün
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {items.map((product) => (
                        <OwnerProductCard
                          key={product.id}
                          product={product}
                          onUpdated={handleProductUpdated}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <LogoutConfirmModal
        open={isLogoutOpen}
        isLoggingOut={isLoggingOut}
        onCancel={() => setIsLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
