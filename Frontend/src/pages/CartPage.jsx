import { useEffect, useState } from 'react'
import SearchBar from '../components/SearchBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { searchProducts } from '../services/productService.js'

function CartPage({ userName }) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  async function handleSearch(query) {
    setIsLoading(true)
    const results = await searchProducts(query)
    setProducts(results)
    setIsLoading(false)
  }

  // Runs when the page first opens. An empty search gets every product.
  // isLoading already starts as true, so we don't set it here.
  useEffect(() => {
    async function loadAllProducts() {
      const results = await searchProducts('')
      setProducts(results)
      setIsLoading(false)
    }

    loadAllProducts()
  }, [])

  // Decide what to show under the search bar.
  let productArea
  if (isLoading) {
    productArea = <p>Loading...</p>
  } else if (products.length === 0) {
    productArea = <p>No products found</p>
  } else {
    productArea = (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-bold">Shared cart</h1>
      <p>Shopping as: {userName}</p>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          <div className="mt-4">{productArea}</div>
        </section>

        {/* The empty third column on the right is for the shared cart (Step 3). */}
      </div>
    </main>
  )
}

export default CartPage
