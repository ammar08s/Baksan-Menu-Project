import type { Category, Product } from "@/data/menu.types";

export function getCategoryProducts(products: Product[] ,category: Category): Product[]{
    return products.filter((product) => {
        return product.category.id === category.id;
    })
    .sort((first, second) =>
        first.name.localeCompare(second.name, "tr"),
    );

} 