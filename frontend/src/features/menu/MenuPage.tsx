import { products, categories } from "@/data/menu";
import CategoryNav from "./components/CategoryNav";
import MenuHeader from "./components/MenuHeader";
import MenuSection from "./components/MenuSection";

export default function MenuPage() {
  const orderedCategories = [...categories].sort(
    (first, second) => first.sortOrder - second.sortOrder,
  );

  return (
    <main className="min-h-screen bg-warm-ivory text-cocoa">
      <MenuHeader />
      <CategoryNav categories={orderedCategories} />

      <div className="mx-auto max-w-3xl px-4 pb-12 pt-8 sm:px-6">
        {orderedCategories.map((category) => {
          const categoryProducts = products
            .filter((product) => {
              return product.categoryId === category.id;
            })
            .sort((first, second) =>
              first.name.localeCompare(second.name, "tr"),
            );

          return (
            <MenuSection
              key={category.id}
              category={category}
              products={categoryProducts}
            />
          );
        })}
      </div>
      <footer className="border-t border-warm-border px-4 py-6 text-center font-serif text-sm text-cocoa/70">
        Afiyet olsun{" "}
        <span className="text-baksan-red" aria-hidden="true">
          ♥
        </span>
      </footer>
    </main>
  );
}