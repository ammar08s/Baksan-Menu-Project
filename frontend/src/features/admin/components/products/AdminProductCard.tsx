import { useState } from "react";
import { Archive, Pencil, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminCategory, AdminProduct } from "../../admin.types";
import {
  AdminProductEditForm,
  type ProductUpdatePayload,
} from "./AdminProductEditForm";

export type { ProductUpdatePayload };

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
  const [isRestoring, setIsRestoring] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isArchived = product.archivedAt !== null;

  async function handleSave(productId: number, payload: ProductUpdatePayload) {
    await onUpdate(productId, payload);
    setIsEditing(false);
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
        {isEditing ? (
          <AdminProductEditForm
            product={product}
            categories={categories}
            onSave={handleSave}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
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
                  onClick={() => {
                    setActionError(null);
                    setIsEditing(true);
                  }}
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
        )}
      </CardContent>
    </Card>
  );
}
