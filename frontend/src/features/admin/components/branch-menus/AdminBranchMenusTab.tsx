import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category } from "@/data/menu.types";
import OwnerMenuFilters, {
  type ProductFilterStatus,
} from "@/features/owner/components/OwnerMenuFilters";
import type {
  BranchMenuProduct,
  BranchSettings,
} from "@/features/owner/owner.types";
import { api } from "@/lib/api";
import type {
  AdminBranch,
  AdminBranchMenuResponse,
  AdminBranchesResponse,
  UpdateAdminBranchMenuResponse,
} from "../../admin.types";
import { getApiErrorMessage } from "../../admin.utils";
import {
  AdminEmptyCard,
  AdminErrorCard,
  AdminLoadingSkeleton,
} from "../shared/AdminStateCards";
import { AdminBranchMenuProductCard } from "./AdminBranchMenuProductCard";

type LoadStatus = "loading" | "success" | "error";

export default function AdminBranchMenusTab() {
  const [branches, setBranches] = useState<AdminBranch[]>([]);
  const [branchesStatus, setBranchesStatus] = useState<LoadStatus>("loading");
  const [branchesRetryCount, setBranchesRetryCount] = useState(0);

  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [products, setProducts] = useState<BranchMenuProduct[]>([]);
  const [menuStatus, setMenuStatus] = useState<LoadStatus>("loading");
  const [menuRetryCount, setMenuRetryCount] = useState(0);

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ProductFilterStatus>("all");

  // 1. Load active branches for the selector
  useEffect(() => {
    const controller = new AbortController();

    async function loadActiveBranches() {
      setBranchesStatus("loading")

      try {
        const res = await api.get<AdminBranchesResponse>("/admin/branches", {
          signal: controller.signal
        })

        const activeBranches = (res.data.branches ?? []).filter(
          (branch) => branch.deactivatedAt === null,
        )

        setBranches(activeBranches)
        setBranchesStatus("success")
        setSelectedBranchId((prev) => {
          const stillActive = activeBranches.some((b) => b.id === prev)
          return stillActive ? prev : (activeBranches[0]?.id ?? "")
        });
      } catch (err) {
        if (axios.isCancel(err)) return;
        setBranchesStatus("error")
      }
    }

    void loadActiveBranches();
    return () => controller.abort();
  }, [branchesRetryCount]);

  // 2. Load menu products whenever selectedBranchId changes
  useEffect(() => {
    if (!selectedBranchId) return;
    const controller = new AbortController();

    async function loadBranchMenu() {
      setMenuStatus("loading")

      try {
        const res = await api.get<AdminBranchMenuResponse>(`/admin/branches/${encodeURIComponent(selectedBranchId)}/menu/products`,
        { signal: controller.signal});

        setProducts(res.data.products ?? [])
        setSelectedCategory(null)
        setStatusFilter("all")
        setMenuStatus("success")
      } catch (err) {
        if (axios.isCancel(err)) return
        setMenuStatus("error")
      }
    }

    void loadBranchMenu();
    return () => controller.abort();
  }, [selectedBranchId, menuRetryCount]);

  const categories = useMemo<Category[]>(() => {
    const byId = new Map<number, Category>();
    for (const product of products) {
      if (!byId.has(product.category.id)) {
        byId.set(product.category.id, product.category);
      }
    }
    return Array.from(byId.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "tr"),
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (
        selectedCategory !== null &&
        product.category.id !== selectedCategory
      ) {
        return false;
      }

      const settings = product.branchSettings;
      switch (statusFilter) {
        case "all":
          return true;
        case "listed":
          return Boolean(settings?.isListed);
        case "available":
          return Boolean(settings?.isListed && settings?.isAvailable);
        case "unavailable":
          return Boolean(settings?.isListed && !settings?.isAvailable);
        case "unlisted":
          return !settings || !settings.isListed;
      }
    });
  }, [products, selectedCategory, statusFilter]);

  const handleSaveProductSettings = useCallback(
    async (productId: number, settings: BranchSettings) => {
      if (!selectedBranchId) return;

      try {
        const res = await api.put<UpdateAdminBranchMenuResponse>(`/admin/branches/${encodeURIComponent(selectedBranchId)}/menu/products/${productId}`, settings)

        setProducts((prev) =>
          prev.map((product) =>
            product.id === productId ? {...product, branchSettings: res.data.settings} : product))
      } catch (err) {
        throw new Error(
          getApiErrorMessage(err, "Menü ayarları kaydedilemedi."),
          { cause: err }
        )
      }
    },
    [selectedBranchId],
  );

  const selectedBranch = branches.find((b) => b.id === selectedBranchId);

  return (
    <div className="space-y-6">
      {/* Branch selector card */}
      <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
        <CardContent className="p-5">
          <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
            ŞUBE MENÜ YÖNETİMİ
          </p>
          <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-cocoa">
            Şube Seçin
          </h2>
          <p className="m-0 mt-1 text-xs text-cocoa/70">
            Yalnızca aktif şubelerin menü ayarları düzenlenebilir. Fiyat ve stok
            değişiklikleri kaydedildiği anda müşteri menüsüne yansır.
          </p>

          {branchesStatus === "loading" && (
            <div className="mt-4 h-10 animate-pulse rounded-xl bg-warm-ivory/80" />
          )}

          {branchesStatus === "error" && (
            <div role="alert" className="mt-4 flex flex-wrap items-center gap-3">
              <p className="m-0 text-xs text-baksan-red">
                Aktif şubeler yüklenemedi.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setBranchesStatus("loading");
                  setBranchesRetryCount((c) => c + 1);
                }}
                className="h-8 cursor-pointer rounded-full border-warm-border px-3.5 text-xs text-cocoa"
              >
                Tekrar dene
              </Button>
            </div>
          )}

          {branchesStatus === "success" && branches.length === 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-warm-border bg-warm-ivory/40 px-4 py-3 text-xs text-cocoa/70">
              <Store className="size-4 text-baksan-gold" aria-hidden="true" />
              Menüsü düzenlenecek aktif şube bulunmuyor.
            </div>
          )}

          {branchesStatus === "success" && branches.length > 0 && (
            <div className="mt-4 max-w-sm space-y-1">
              <label
                htmlFor="admin-branch-menu-select"
                className="block text-xs font-medium text-cocoa"
              >
                Aktif şube
              </label>
              <Select
                value={selectedBranchId || undefined}
                onValueChange={(value) => {
                  setMenuStatus("loading");
                  setSelectedBranchId(value);
                }}
              >
                <SelectTrigger id="admin-branch-menu-select">
                  <SelectValue placeholder="Şube seçin" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected branch menu */}
      {branchesStatus === "success" && selectedBranchId && (
        <section aria-label="Şube menüsü" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 font-serif text-xl font-semibold text-cocoa">
              {selectedBranch ? `${selectedBranch.name} Menüsü` : "Şube Menüsü"}
            </h2>
            {menuStatus === "success" && (
              <span className="text-xs text-cocoa/60">
                {filteredProducts.length} / {products.length} ürün
              </span>
            )}
          </div>

          {menuStatus === "loading" && (
            <AdminLoadingSkeleton count={3} heightClassName="h-36" />
          )}

          {menuStatus === "error" && (
            <AdminErrorCard
              title="Şube menüsü yüklenemedi"
              onRetry={() => {
                setMenuStatus("loading");
                setMenuRetryCount((c) => c + 1);
              }}
            />
          )}

          {menuStatus === "success" && (
            <>
              {products.length > 0 && (
                <OwnerMenuFilters
                  categories={categories}
                  selectedCategory={selectedCategory}
                  statusFilter={statusFilter}
                  onSelectCategory={setSelectedCategory}
                  onSelectStatus={setStatusFilter}
                />
              )}

              {products.length === 0 ? (
                <AdminEmptyCard
                  title="Aktif katalog ürünü bulunmuyor"
                  description="Önce Ürünler sekmesinden aktif ürün ekleyin."
                />
              ) : filteredProducts.length === 0 ? (
                <AdminEmptyCard
                  title="Filtreye uyan ürün bulunamadı"
                  description="Farklı bir kategori veya durum filtresi deneyin."
                />
              ) : (
                <div className="space-y-3.5">
                  {filteredProducts.map((product) => (
                    <AdminBranchMenuProductCard
                      key={`${selectedBranchId}-${product.id}`}
                      product={product}
                      onSave={handleSaveProductSettings}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
