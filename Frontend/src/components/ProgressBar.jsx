import { FREE_DELIVERY_CENTS } from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

function ProgressBar({ totalCents }) {
  let message
  let percent

  if (totalCents >= FREE_DELIVERY_CENTS) {
    message = 'Free delivery unlocked!'
    percent = 100
  } else {
    message = formatPrice(FREE_DELIVERY_CENTS - totalCents) + ' more to go'
    percent = (totalCents / FREE_DELIVERY_CENTS) * 100
  }

  return (
    <div>
      <p className="font-medium">{message}</p>
      <div className="mt-1 h-3 rounded-full bg-gray-200">
        <div
          className="h-3 rounded-full bg-green-700"
          style={{ width: percent + '%' }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
