import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { OrderItem } from '@/types'
import { formatMoney } from '@/utils/money'
import { getItemTotal } from '@/utils/orderMath'

type ItemRowProps = {
  item: OrderItem
  canEdit: boolean // you can only change items you added yourself
  onChangeQuantity: (newQuantity: number) => void
}

// One product line in the cart: picture, name, quantity and price.
export function ItemRow({ item, canEdit, onChangeQuantity }: ItemRowProps) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xl">
        {item.product.emoji}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.product.name}</p>
        <p className="text-xs text-muted-foreground">
          {item.product.size} · {formatMoney(item.product.price)}
        </p>
      </div>

      {canEdit ? (
        <div className="flex items-center rounded-lg border">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChangeQuantity(item.quantity - 1)}
            aria-label={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
          >
            {item.quantity === 1 ? <Trash2 /> : <Minus />}
          </Button>
          <span className="w-5 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChangeQuantity(item.quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus />
          </Button>
        </div>
      ) : (
        <span className="text-sm text-muted-foreground tabular-nums">×{item.quantity}</span>
      )}

      <p className="w-16 text-right text-sm font-medium tabular-nums">{formatMoney(getItemTotal(item))}</p>
    </div>
  )
}
