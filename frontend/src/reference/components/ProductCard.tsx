import type { Product } from '../../data/menu.types'

type ProductCardProps = {
  product: Product
}

const priceFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
})

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-warm-border bg-menu-card">
      <div className="relative aspect-[1.42/1] overflow-hidden bg-baksan-gold/15">
        <img
          className="size-full object-cover"
          src={product.imageUrl}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.src = '/test.jpg'
          }}
        />
        {!product.isAvailable && (
          <span className="absolute bottom-2 left-2 rounded-full bg-pistachio px-2.5 py-1 text-[10px] font-bold text-white">
            Şu an mevcut değil
          </span>
        )}
      </div>
      <div className="p-3.5">
        <h2 className="m-0 font-serif text-base font-semibold leading-tight text-cocoa">
          {product.name}
        </h2>
        <p className="mb-2.5 mt-1.5 min-h-8 text-[11px] leading-relaxed text-cocoa/70">
          {product.description}
        </p>
        <p className="m-0 text-sm font-bold text-baksan-red">
          {priceFormatter.format(product.price)}
        </p>
      </div>
    </article>
  )
}
