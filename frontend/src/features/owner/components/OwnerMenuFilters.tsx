import { Button } from "@/components/ui/button";
import type { Category } from "@/data/menu.types";

export type ProductFilterStatus =
  | "all"
  | "listed"
  | "available"
  | "unavailable"
  | "unlisted";

const STATUS_FILTERS: Array<{ value: ProductFilterStatus; label: string }> = [
  { value: "all", label: "Tümü" },
  { value: "listed", label: "Şubemdekiler" },
  { value: "available", label: "Mevcut" },
  { value: "unavailable", label: "Tükendi" },
  { value: "unlisted", label: "Menüde değil" },
];

type OwnerMenuFiltersProps = {
  categories: Category[];
  selectedCategory: number | null;
  statusFilter: ProductFilterStatus;
  onSelectCategory: (categoryId: number | null) => void;
  onSelectStatus: (status: ProductFilterStatus) => void;
};

export default function OwnerMenuFilters({
  categories,
  selectedCategory,
  statusFilter,
  onSelectCategory,
  onSelectStatus,
}: OwnerMenuFiltersProps) {
  return (
    <section
      aria-label="Ürün filtreleri"
      className="mb-6 space-y-3 rounded-2xl border border-warm-border bg-menu-card p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[11px] font-semibold tracking-wide text-cocoa/60 uppercase">
          Kategori:
        </span>
        <Button
          type="button"
          variant={selectedCategory === null ? "default" : "outline"}
          onClick={() => onSelectCategory(null)}
          className={`h-8 cursor-pointer rounded-full px-3.5 text-xs ${
            selectedCategory === null
              ? "bg-baksan-red text-white hover:bg-baksan-red-pressed"
              : "border-warm-border bg-warm-ivory/60 text-cocoa hover:bg-warm-border/40"
          }`}
        >
          Tümü
        </Button>
        {categories.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <Button
              key={category.id}
              type="button"
              variant={isActive ? "default" : "outline"}
              onClick={() => onSelectCategory(category.id)}
              className={`h-8 cursor-pointer rounded-full px-3.5 text-xs ${
                isActive
                  ? "bg-baksan-red text-white hover:bg-baksan-red-pressed"
                  : "border-warm-border bg-warm-ivory/60 text-cocoa hover:bg-warm-border/40"
              }`}
            >
              {category.name}
            </Button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-warm-border/60 pt-3">
        <span className="mr-1 text-[11px] font-semibold tracking-wide text-cocoa/60 uppercase">
          Durum:
        </span>
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.value;
          return (
            <Button
              key={filter.value}
              type="button"
              variant={isActive ? "default" : "outline"}
              onClick={() => onSelectStatus(filter.value)}
              className={`h-8 cursor-pointer rounded-full px-3.5 text-xs ${
                isActive
                  ? "bg-cocoa text-white hover:bg-cocoa/90"
                  : "border-warm-border bg-warm-ivory/60 text-cocoa hover:bg-warm-border/40"
              }`}
            >
              {filter.label}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
