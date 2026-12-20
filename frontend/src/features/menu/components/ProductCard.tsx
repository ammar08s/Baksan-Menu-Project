import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { Product } from '@/data/menu.types'

type ProductCardProps = {
  product: Product
}

const priceFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 2,
	
})

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <div className="relative aspect-[1.42/1] overflow-hidden bg-baksan-gold/15">
        <img className='size-full object-cover' src={product.imageUrl} alt={product.name} onError={(event) => { event.currentTarget.src = '/test.jpg' }}/>
        {!product.isAvailable && (
          <Badge className="absolute bottom-2 left-2 border-0 bg-pistachio px-2.5 py-1 text-[10px] text-white hover:bg-pistachio">
            Şu an mevcut değil
          </Badge>
        )}
      </div>
    	<CardContent className="p-3.5">
				<h2 className="m-0 font-serif text-base font-semibold leading-tight text-cocoa">{product.name}</h2>
        <p className="mb-2.5 mt-1.5 min-h-8 text-[11px] leading-relaxed text-cocoa/70">{product.description}</p>
        <p className="m-0 text-sm font-bold text-baksan-red">{priceFormatter.format(Number(product.price))}</p>
			</CardContent>
    </Card>
  )
}
