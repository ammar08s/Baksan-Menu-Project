import { useState, type FormEvent } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminCategory } from "../../admin.types";

interface AdminCategoryCardProps {
  category: AdminCategory;
  onUpdate: (
    categoryId: number,
    payload: { name: string; sortOrder: number },
  ) => Promise<void>;
  onRequestDelete: (category: AdminCategory) => void;
}

export function AdminCategoryCard({
  category,
  onUpdate,
  onRequestDelete,
}: AdminCategoryCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder));
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const nameInputId = `category-name-${category.id}`;
  const sortOrderInputId = `category-sort-${category.id}`;

  function handleStartEdit() {
    setName(category.name);
    setSortOrder(String(category.sortOrder));
    setEditError(null);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setName(category.name);
    setSortOrder(String(category.sortOrder));
    setEditError(null);
    setIsEditing(false);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    const parsedOrder = Number(sortOrder);

    if (!trimmedName) {
      setEditError("Kategori adı boş olamaz.");
      return;
    }

    if (!Number.isInteger(parsedOrder)) {
      setEditError("Sıra numarası tam sayı olmalıdır.");
      return;
    }

    setIsSaving(true);
    setEditError(null);

    try {
      await onUpdate(category.id, { name: trimmedName, sortOrder: parsedOrder });
      setIsEditing(false);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Kategori güncellenemedi.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-5">
        {!isEditing ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="border-0 bg-baksan-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-cocoa hover:bg-baksan-gold/15">
                Sıra: {category.sortOrder}
              </Badge>
              <h3 className="m-0 font-serif text-lg font-semibold text-cocoa">
                {category.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleStartEdit}
                className="h-9 cursor-pointer gap-1.5 rounded-full border-warm-border bg-warm-ivory/60 px-3.5 text-xs font-medium text-cocoa hover:bg-warm-border/40"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Düzenle
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => onRequestDelete(category)}
                className="h-9 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 px-3.5 text-xs font-medium text-baksan-red hover:bg-baksan-red/10"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Sil
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_130px]">
              <div className="space-y-1">
                <label
                  htmlFor={nameInputId}
                  className="block text-xs font-medium text-cocoa"
                >
                  Kategori adı
                </label>
                <input
                  id={nameInputId}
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
                  htmlFor={sortOrderInputId}
                  className="block text-xs font-medium text-cocoa"
                >
                  Sıra no
                </label>
                <input
                  id={sortOrderInputId}
                  type="number"
                  step={1}
                  required
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value);
                    setEditError(null);
                  }}
                  className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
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
