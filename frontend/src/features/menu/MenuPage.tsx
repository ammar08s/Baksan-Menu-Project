// Data Imports
import { categories } from "@/data/menu";
// Component Imports
import CategoryNav from "./components/CategoryNav";
import MenuHeader from "./components/MenuHeader";
import MenuSection from "./components/MenuSection";
// React Imports
import { useState, useMemo } from "react";
// Helper Imports
import { getCategoryProducts } from "./helpers/categoryProducts";
import { orderCategories } from "./helpers/orderCategories";

const  orderedCategories = orderCategories(categories)

export default function MenuPage() {
	const [selectedCategory, setSelectedCategory] = useState<number | null> (null)

	const visibleCategories = useMemo(() => {
		if (selectedCategory === null)
			return orderedCategories
		const matched = orderedCategories.find(
			(category) => category.id === selectedCategory
		);

		return matched ? [matched] : []
	}, [selectedCategory])

	return (
    <main id="menu-top" className="min-h-screen bg-warm-ivory text-cocoa">
      <MenuHeader />
      <CategoryNav selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} categories={orderedCategories} />

      <div className="mx-auto max-w-3xl px-4 pb-12 pt-8 sm:px-6">
        {visibleCategories.map((category)=>{
					return (
					<MenuSection 
						key={category.id}
						category={category}
						products={getCategoryProducts(category)}
					/>)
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