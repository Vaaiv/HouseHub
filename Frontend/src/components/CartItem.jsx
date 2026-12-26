import { formatPrice } from '../utils/formatPrice.js'

function CartItem({ item, isMine, changeQuantity, removeFromCart }) {
  return (
    <li className="py-2">
      <div className="flex justify-between gap-2">
        <span>
          {item.name} <span className="text-sm text-gray-600">{item.size}</span>
        </span>
        <span>{formatPrice(item.priceCents * item.quantity)}</span>
      </div>

      <div className="mt-1 flex items-center gap-2 text-sm">
        {isMine && (
          <button
            type="button"
            aria-label={'Decrease ' + item.name}
            onClick={() => changeQuantity(item.productId, -1)}
            className="h-8 w-8 rounded border border-gray-300"
          >
            -
          </button>
        )}

        <span>Qty {item.quantity}</span>

        {isMine && (
          <>
            <button
              type="button"
              aria-label={'Increase ' + item.name}
              onClick={() => changeQuantity(item.productId, 1)}
              className="h-8 w-8 rounded border border-gray-300"
            >
              +
            </button>
            <button
              type="button"
              aria-label={'Remove ' + item.name}
              onClick={() => removeFromCart(item.productId)}
              className="ml-auto p-1 text-red-700 underline"
            >
              Remove
            </button>
          </>
        )}
      </div>
    </li>
  )
}

export default CartItem
