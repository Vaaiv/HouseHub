import { Plus } from 'lucide-react'
import type { Product } from '@/types'
import { formatMoney } from '@/utils/money'

type ProductCardProps = {
  product: Product
  quantityInMyCart: number // 0 if I haven't added it
  onAdd: () => void
}

// A product tile: picture with a round + button on it, then price and name.
// The button turns orange and shows the count once it's in your cart.
export function ProductCard({ product, quantityInMyCart, onAdd }: ProductCardProps) {
  const isInCart = quantityInMyCart > 0

  return (
    <div className="w-full">
      <div className="relative flex aspect-square items-center justify-center rounded-xl bg-muted text-5xl">
        {product.emoji}

        <button
          type="button"
          onClick={onAdd}
          aria-label={'Add ' + product.name}
          className={
            'absolute bottom-2 right-2 flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm font-semibold shadow-sm ring-1 transition-colors ' +
            (isInCart
              ? 'bg-brand-500 text-white ring-brand-500 hover:bg-brand-600'
              : 'bg-background text-foreground ring-border hover:bg-muted')
          }
        >
          {isInCart ? quantityInMyCart : <Plus className="size-4" />}
        </button>
      </div>

      <p className="mt-2 text-sm font-semibold tabular-nums">{formatMoney(product.price)}</p>
      <p className="line-clamp-1 text-sm">{product.name}</p>
      <p className="text-xs text-muted-foreground">{product.size}</p>
    </div>
  )
}
