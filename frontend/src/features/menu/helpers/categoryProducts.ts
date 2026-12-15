import type { Category, Product } from "@/data/menu.types";
import { products } from "@/data/menu";

export function getCategoryProducts(category: Category): Product[]{
    return products.filter((product) => {
        return product.categoryId === category.id;
    })
    .sort((first, second) =>
        first.name.localeCompare(second.name, "tr"),
    );

} 