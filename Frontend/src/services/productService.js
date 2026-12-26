import products from '../data/products.js'

// All product search goes through this function.
// Later, only this file needs to change to use the real Walmart search.
export async function searchProducts(query) {
  // Wait half a second to act like a real internet request.
  await new Promise((resolve) => setTimeout(resolve, 500))

  const searchText = query.trim().toLowerCase()

  // An empty search matches every product.
  return products.filter((product) =>
    product.name.toLowerCase().includes(searchText),
  )
}
