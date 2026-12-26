// $35.00 in cents.
export const FREE_DELIVERY_CENTS = 3500

// $37.00 in cents. From $35 to $37 we warn that the total is close.
export const CLOSE_TOTAL_CENTS = 3700

// Adds up price x quantity for a list of cart items.
export function getTotalCents(items) {
  let total = 0
  for (const item of items) {
    total = total + item.priceCents * item.quantity
  }
  return total
}
