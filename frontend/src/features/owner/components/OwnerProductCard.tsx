import { useState, type FormEvent } from "react";
import axios from "axios";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { BranchMenuProduct, BranchSettings } from "../owner.types";

const PRICE_REGEX = /^\d{1,8}(\.\d{1,2})?$/;

type OwnerProductCardProps = {
  product: BranchMenuProduct;
  onUpdated: (productId: number, result: BranchSettings) => void;
};

function getStatusBadge(product: BranchMenuProduct) {
  const settings = product.branchSettings;

  if (!settings || !settings.isListed) {
    return (
      <Badge className="border-0 bg-warm-border/70 px-2.5 py-0.5 text-[11px] font-medium text-cocoa/80 hover:bg-warm-border/70">
        Menüde değil
      </Badge>
    );
  }

  if (!settings.isAvailable) {
    return (
      <Badge className="border-0 bg-baksan-gold/20 px-2.5 py-0.5 text-[11px] font-medium text-cocoa hover:bg-baksan-gold/20">
        Tükendi
      </Badge>
    );
  }

  return (
    <Badge className="border-0 bg-pistachio/15 px-2.5 py-0.5 text-[11px] font-medium text-pistachio hover:bg-pistachio/15">
      Menüde
    </Badge>
  );
}

export default function OwnerProductCard({
  product,
  onUpdated,
}: OwnerProductCardProps) {
  const isInBranchMenu = Boolean(product.branchSettings?.isListed);

  const [isAdding, setIsAdding] = useState(false);
  const [price, setPrice] = useState(product.branchSettings?.price ?? "");
  const [isAvailable, setIsAvailable] = useState(
    product.branchSettings?.isAvailable ?? true,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const priceId = `price-${product.id}`;
  const availableId = `available-${product.id}`;

  async function saveSettings(next: BranchSettings) {
    setError(null);
    setIsSaved(false);
    setIsSaving(true);

    try {
      const res = await api.put<{ result: BranchSettings }>(
        `/owner/menu/products/${product.id}`,
        next,
      );
      setPrice(res.data.result.price);
      setIsAvailable(res.data.result.isAvailable);
      setIsAdding(false);
      onUpdated(product.id, res.data.result);
      setIsSaved(next.isListed);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 400) {
          setError("Fiyat veya ayar bilgileri geçersiz.");
        } else if (status === 404) {
          setError("Bu ürün artık katalogda aktif değil.");
        } else {
          setError("Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.");
        }
      } else {
        setError("Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const trimmedPrice = price.trim();
    if (!PRICE_REGEX.test(trimmedPrice)) {
      setIsSaved(false);
      setError(
        "Geçerli bir fiyat girin (en fazla 8 tam, 2 ondalık basamak; örn. 520.00).",
      );
      return;
    }

    await saveSettings({
      price: trimmedPrice,
      isListed: true,
      isAvailable,
    });
  }

  async function handleRemoveFromBranch() {
    if (isSaving || !product.branchSettings) return;

    await saveSettings({
      price: product.branchSettings.price,
      isListed: false,
      isAvailable,
    });
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-warm-border/60 bg-baksan-gold/10 sm:size-22">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="size-full object-cover"
              onError={(event) => {
                event.currentTarget.src = "/test.jpg";
              }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
                  {product.category.name}
                </p>
                <h3 className="m-0 mt-0.5 truncate font-serif text-lg font-semibold text-cocoa">
                  {product.name}
                </h3>
              </div>
              {getStatusBadge(product)}
            </div>

            <p className="m-0 mt-1.5 line-clamp-2 text-xs leading-relaxed text-cocoa/70">
              {product.description}
            </p>
          </div>
        </div>

        {/* Not in branch menu yet */}
        {!isInBranchMenu && !isAdding && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-warm-border/70 pt-3.5">
            <p className="m-0 text-xs text-cocoa/70">
              Bu ürün şu anda şube menünüzde yer almıyor.
            </p>
            <Button
              type="button"
              onClick={() => {
                setError(null);
                setIsSaved(false);
                setIsAdding(true);
              }}
              className="h-9 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-4 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Şubeye ekle
            </Button>
          </div>
        )}

        {/* Adding to branch OR editing existing branch product */}
        {(isInBranchMenu || isAdding) && (
          <form
            onSubmit={handleSave}
            className="mt-4 border-t border-warm-border/70 pt-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-wrap items-end gap-4">
                <div className="w-full space-y-1 sm:w-36">
                  <label
                    htmlFor={priceId}
                    className="block text-xs font-medium text-cocoa"
                  >
                    Fiyat (₺)
                  </label>
                  <input
                    id={priceId}
                    name="price"
                    type="text"
                    inputMode="decimal"
                    value={price}
                    onChange={(event) => {
                      setPrice(event.target.value);
                      setIsSaved(false);
                      setError(null);
                    }}
                    placeholder="0.00"
                    className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>

                <label
                  htmlFor={availableId}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 text-xs font-medium text-cocoa"
                >
                  <input
                    id={availableId}
                    name="isAvailable"
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(event) => {
                      setIsAvailable(event.target.checked);
                      setIsSaved(false);
                      setError(null);
                    }}
                    className="size-4 rounded border-input accent-baksan-red"
                  />
                  Mevcut
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isInBranchMenu ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    onClick={handleRemoveFromBranch}
                    className="h-10 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 px-4 text-xs font-medium text-baksan-red hover:bg-baksan-red/10"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Menüden kaldır
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    onClick={() => {
                      setIsAdding(false);
                      setError(null);
                    }}
                    className="h-10 cursor-pointer rounded-full border-warm-border px-4 text-xs font-medium text-cocoa hover:bg-warm-border/40"
                  >
                    Vazgeç
                  </Button>
                )}

                <Button
                  type="submit"
                  disabled={isSaving}
                  aria-busy={isSaving}
                  className="h-10 cursor-pointer rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
                >
                  {isSaving
                    ? "Kaydediliyor..."
                    : isInBranchMenu
                      ? "Kaydet"
                      : "Şubeye ekle"}
                </Button>
              </div>
            </div>

            {error && (
              <p role="alert" className="m-0 mt-2.5 text-xs text-baksan-red">
                {error}
              </p>
            )}

            {isSaved && (
              <p
                role="status"
                className="m-0 mt-2.5 text-xs font-medium text-pistachio"
              >
                Kaydedildi
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
