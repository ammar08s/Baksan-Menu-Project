import { Button } from "@/components/ui/button"
import type { Category } from "@/data/menu.types"

type CategoryNavProps = {
  categories: Category[]
}

export default function CategoryNav({ categories }: CategoryNavProps){
    
    return (
        <nav className="sticky top-0 z-10 border-y border-warm-border/80 bg-warm-ivory/95 backdrop-blur" aria-label="Menü kategorileri">
            <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
                <Button className="h-10 bg-baksan-red px-4 rounded-full text-sm text-white hover:bg-baksan-red-pressed" type="button" aria-pressed="true">Tümü</Button>
                {categories.map((category)=>(
                    <Button className="h-10 px-4 rounded-full text-sm text-cacoa bg-menu-card hover:bg-warm-border/40" key={category.id} variant="outline" type="button">
                        {category.name}
                    </Button>
                ))}
            </div>
        </nav>
    )
}