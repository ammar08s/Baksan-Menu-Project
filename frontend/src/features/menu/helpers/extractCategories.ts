import type { Category } from "@/data/menu.types";
import { orderCategories } from "./orderCategories";

export function extractCategoriesFromProducts(
  products: ReadonlyArray<{ category?: Category }>,
): Category[] {
  const byId = new Map<number, Category>();

  for (const product of products){
    const { category } = product
    if (category && !byId.has(category.id))
      byId.set(category.id, category)
  }

  const uniqueCategories: Category[] = orderCategories(Array.from(byId.values()));
  return uniqueCategories;
}