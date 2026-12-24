import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type {
  BranchMenuProduct,
  BranchSettings,
} from "@/features/owner/owner.types";

const PRICE_REGEX = /^\d{1,8}(\.\d{1,2})?$/;

interface AdminBranchMenuProductCardProps {
  product: BranchMenuProduct;
  onSave: (productId: number, settings: BranchSettings) => Promise<void>;
}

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

export function AdminBranchMenuProductCard({
  product,
  onSave,
}: AdminBranchMenuProductCardProps) {
  const currentSettings = product.branchSettings;
  const isCurrentlyListed = Boolean(currentSettings?.isListed);

  const [price, setPrice] = useState(currentSettings?.price ?? "");
  const [isAvailable, setIsAvailable] = useState(
    currentSettings?.isAvailable ?? true,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const priceInputId = `admin-branch-price-${product.id}`;
  const availableInputId = `admin-branch-available-${product.id}`;

  async function submitSettings(nextSettings: BranchSettings) {
    setIsSaving(true);
    setError(null);
    setSavedNotice(false);

    try {
      await onSave(product.id, nextSettings);
      setSavedNotice(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Şube ürün ayarı kaydedilemedi.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveOrList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const trimmedPrice = price.trim();
    if (!PRICE_REGEX.test(trimmedPrice)) {
      setError("Lütfen geçerli bir TRY fiyatı girin (ör. 520.00).");
      return;
    }

    await submitSettings({
      price: trimmedPrice,
      isListed: true,
      isAvailable,
    });
  }

  async function handleUnlist() {
    if (isSaving || !currentSettings) return;

    const trimmedPrice = price.trim();
    const fallbackPrice = PRICE_REGEX.test(trimmedPrice)
      ? trimmedPrice
      : currentSettings.price;

    await submitSettings({
      price: fallbackPrice,
      isListed: false,
      isAvailable,
    });
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-24 w-full shrink-0 rounded-xl border border-warm-border bg-warm-ivory object-cover sm:size-24"
          />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-0 bg-baksan-gold/15 px-2.5 py-0.5 text-[11px] font-medium text-cocoa hover:bg-baksan-gold/15">
                    {product.category.name}
                  </Badge>
                  {getStatusBadge(product)}
                </div>
                <h3 className="m-0 font-serif text-lg font-semibold text-cocoa">
                  {product.name}
                </h3>
                <p className="m-0 text-xs leading-relaxed text-cocoa/75">
                  {product.description}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSaveOrList}
              className="flex flex-col gap-3 border-t border-warm-border/70 pt-3 sm:flex-row sm:items-end sm:justify-between"
            >
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-36 space-y-1">
                  <label
                    htmlFor={priceInputId}
                    className="block text-xs font-medium text-cocoa"
                  >
                    Fiyat (TRY)
                  </label>
                  <input
                    id={priceInputId}
                    type="text"
                    inputMode="decimal"
                    required
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setError(null);
                      setSavedNotice(false);
                    }}
                    placeholder="520.00"
                    className="h-9 w-full rounded-xl border border-input bg-warm-ivory/40 px-3 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>

                <label
                  htmlFor={availableInputId}
                  className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-warm-border bg-warm-ivory/40 px-3 text-xs font-medium text-cocoa select-none"
                >
                  <input
                    id={availableInputId}
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => {
                      setIsAvailable(e.target.checked);
                      setError(null);
                      setSavedNotice(false);
                    }}
                    className="size-4 accent-baksan-red"
                  />
                  Stokta mevcut
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isCurrentlyListed && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    onClick={handleUnlist}
                    className="h-9 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 px-3.5 text-xs font-medium text-baksan-red hover:bg-baksan-red/10"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Menüden kaldır
                  </Button>
                )}

                <Button
                  type="submit"
                  disabled={isSaving}
                  aria-busy={isSaving}
                  className="h-9 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-4 text-xs font-medium text-white hover:bg-baksan-red-pressed"
                >
                  {!isCurrentlyListed && (
                    <Plus className="size-3.5" aria-hidden="true" />
                  )}
                  {isSaving
                    ? "Kaydediliyor..."
                    : isCurrentlyListed
                      ? "Kaydet"
                      : "Şubeye ekle"}
                </Button>
              </div>
            </form>

            {error && (
              <p role="alert" className="m-0 text-xs text-baksan-red">
                {error}
              </p>
            )}

            {savedNotice && !error && (
              <p
                role="status"
                className="m-0 text-xs font-medium text-pistachio"
              >
                Şube menü ayarı kaydedildi.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
