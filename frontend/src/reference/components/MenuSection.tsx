import type { Category, Product } from '../../data/menu.types'
import ProductCard from './ProductCard'

type MenuSectionProps = {
  category: Category
  products: Product[]
}

export default function MenuSection({ category, products }: MenuSectionProps) {
  return (
    <section className="mb-9 last:mb-0" aria-labelledby={`category-${category.id}`}>
      <div className="mb-4">
        <p className="m-0 text-[9px] font-bold tracking-[0.16em] text-baksan-gold">BAKSAN’DAN</p>
        <h1 className="m-0 mt-1 font-serif text-[27px] font-semibold tracking-tight text-cocoa" id={`category-${category.id}`}>
          {category.name}
        </h1>
      </div>
      <div className="grid grid-cols-1 gap-3 min-[361px]:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
