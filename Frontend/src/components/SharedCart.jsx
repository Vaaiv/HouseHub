import { useNavigate } from 'react-router'
import CartItem from './CartItem.jsx'
import ProgressBar from './ProgressBar.jsx'
import { FREE_DELIVERY_CENTS, getTotalCents } from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

function SharedCart({ userName, cart, changeQuantity, removeFromCart }) {
  const navigate = useNavigate()

  const totalCents = getTotalCents(cart)

  // A Set keeps each name only once.
  const people = [...new Set(cart.map((item) => item.addedBy))]

  return (
    <section className="mt-4 self-start rounded border border-gray-200 p-4">
      <ProgressBar totalCents={totalCents} />

      {people.map((person) => {
        const personItems = cart.filter((item) => item.addedBy === person)
        const isMe = person === userName

        return (
          <div key={person} className="mt-4">
            <div className="flex justify-between border-b border-gray-200 pb-1 font-bold">
              <h2>{isMe ? person + ' (you)' : person}</h2>
              <span>{formatPrice(getTotalCents(personItems))}</span>
            </div>
            <ul>
              {personItems.map((item) => (
                <CartItem
                  key={item.productId}
                  item={item}
                  isMine={isMe}
                  changeQuantity={changeQuantity}
                  removeFromCart={removeFromCart}
                />
              ))}
            </ul>
          </div>
        )
      })}

      <div className="mt-4 flex justify-between border-t border-gray-300 pt-2 font-bold">
        <span>Cart total</span>
        <span>{formatPrice(totalCents)}</span>
      </div>

      <button
        type="button"
        disabled={totalCents < FREE_DELIVERY_CENTS}
        onClick={() => navigate('/bill')}
        className="mt-4 w-full rounded bg-yellow-400 p-2 font-medium disabled:opacity-50"
      >
        Order now
      </button>
    </section>
  )
}

export default SharedCart
