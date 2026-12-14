import type { Category } from '../../data/menu.types'

type CategoryNavProps = {
  categories: Category[]
}

export default function CategoryNav({ categories }: CategoryNavProps) {
  return (
    <nav
      className="sticky top-0 z-10 border-y border-warm-border/80 bg-warm-ivory/95 backdrop-blur"
      aria-label="Menü kategorileri"
    >
      <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
        <button
          className="min-h-10 shrink-0 rounded-full border border-baksan-red bg-baksan-red px-4 text-sm font-semibold text-white"
          type="button"
          aria-current="true"
        >
          Tümü
        </button>
        {categories.map((category) => (
          <button
            className="min-h-10 shrink-0 rounded-full border border-warm-border bg-menu-card px-4 text-sm font-semibold text-cocoa"
            key={category.id}
            type="button"
          >
            {category.name}
          </button>
        ))}
      </div>
    </nav>
  )
}
