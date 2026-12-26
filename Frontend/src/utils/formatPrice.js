// Turns whole cents into a price to show, like 348 -> "$3.48".
export function formatPrice(cents) {
  return '$' + (cents / 100).toFixed(2)
}
