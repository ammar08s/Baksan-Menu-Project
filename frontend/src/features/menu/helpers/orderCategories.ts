import type { Category } from "@/data/menu.types";

export function orderCategories(categories: Category[]): Category[]{
    return [...categories].sort(
        (first, second) => first.sortOrder - second.sortOrder,
    );
}
