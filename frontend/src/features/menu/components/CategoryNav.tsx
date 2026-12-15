import { Button } from "@/components/ui/button"
import type { Category } from "@/data/menu.types"

type CategoryNavProps = {
  categories: Category[]
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const baseButtonClass = "h-10 px-4 text-sm rounded-full cursor-pointer"
const activeButtonClass = "text-white bg-baksan-red hover:bg-baksan-red-pressed"
const inactiveButtonClass = "text-cocoa bg-menu-card hover:bg-warm-border/40"

export default function CategoryNav({ onSelectCategory, selectedCategory, categories }: CategoryNavProps){
	const isAllSelected = selectedCategory === "Tümü"
	
	return (
		<nav className="sticky top-0 z-10 border-y border-warm-border/80 bg-warm-ivory/95 backdrop-blur" aria-label="Menü kategorileri">
				<div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
						<Button className={`${baseButtonClass} ${isAllSelected ? activeButtonClass : inactiveButtonClass}`}
							variant={isAllSelected ? "default" : "outline"}
							type="button"
							aria-pressed={isAllSelected}
							onClick={()=>onSelectCategory("Tümü")}>
								Tümü
						</Button>

						{categories.map((category)=>{
							const isSelected = selectedCategory === String(category.id)
							const cName = `${baseButtonClass} ${isSelected ? activeButtonClass : inactiveButtonClass}`
							return (
							<Button className={cName} 
								key={category.id}
								variant={isSelected ? "default" : "outline"}
								aria-pressed={isSelected}
								type="button"
								onClick={()=>onSelectCategory(String(category.id))}>
								{category.name}
							</Button>)
						})}
				</div>
		</nav>
	)
}