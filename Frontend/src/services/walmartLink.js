// Builds a link that opens Walmart with our items in the cart.
// Returns '' if no item has a walmartId.
export function buildWalmartLink(cart) {
  // Total quantity for each walmartId, like { 10450114: 3 }.
  const quantities = {}

  for (const item of cart) {
    if (item.walmartId) {
      const quantitySoFar = quantities[item.walmartId] || 0
      quantities[item.walmartId] = quantitySoFar + item.quantity
    }
  }

  const walmartIds = Object.keys(quantities)
  if (walmartIds.length === 0) {
    return ''
  }

  // Each part looks like ID_QTY, joined with commas.
  const parts = walmartIds.map((id) => id + '_' + quantities[id])
  return 'https://www.walmart.com/sc/cart/addToCart?items=' + parts.join(',')
}
