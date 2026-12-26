// Items from 2 fake roommates, so the cart doesn't start empty.
const startingCart = [
  { productId: 1, name: 'Whole Milk', size: '1 gal', priceCents: 348, quantity: 1, addedBy: 'Maya', walmartId: '10450114' },
  { productId: 2, name: 'Large Eggs', size: '12 count', priceCents: 297, quantity: 1, addedBy: 'Maya' },
  { productId: 12, name: 'Ground Coffee', size: '12 oz', priceCents: 598, quantity: 1, addedBy: 'Maya' },
  { productId: 6, name: 'White Rice', size: '5 lb', priceCents: 398, quantity: 1, addedBy: 'Jordan' },
  { productId: 7, name: 'Spaghetti', size: '16 oz', priceCents: 98, quantity: 2, addedBy: 'Jordan' },
  { productId: 8, name: 'Tomato Pasta Sauce', size: '24 oz', priceCents: 197, quantity: 1, addedBy: 'Jordan' },
  { productId: 3, name: 'White Bread', size: '20 oz', priceCents: 142, quantity: 1, addedBy: 'Jordan', walmartId: '10315752' },
]

export default startingCart
