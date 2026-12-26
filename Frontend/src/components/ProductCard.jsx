import { formatPrice } from '../utils/formatPrice.js'

function ProductCard({ product }) {
  return (
    <div className="flex flex-col rounded border border-gray-200 p-3">
      <img src={product.image} alt="" className="w-full rounded" />
      <h2 className="mt-2 font-medium">{product.name}</h2>
      <p className="text-sm text-gray-600">{product.size}</p>
      <p className="mt-1 mb-3 font-bold">{formatPrice(product.priceCents)}</p>

      {/* This button gets its click handler in Step 3. */}
      <button
        type="button"
        className="mt-auto rounded bg-green-700 p-2 font-medium text-white"
      >
        Add
      </button>
    </div>
  )
}

export default ProductCard
