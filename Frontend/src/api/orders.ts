// The shared Walmart order.
// Every function that changes the order returns the updated order,
// the same way a real backend would answer.

import { copy, expenses, makeId, orders, products } from '../mockData'
import type { Order, Product } from '../types'
import { todayString } from '../utils/dates'
import { roundMoney } from '../utils/money'
import { DELIVERY_MINIMUM, getOrderSubtotal, TAX_RATE } from '../utils/orderMath'
import { splitBill } from '../utils/splitBill'

// Search the product list. Later this calls the Walmart API.
export async function searchProducts(query: string): Promise<Product[]> {
  const cleanQuery = query.trim().toLowerCase()
  const results = products.filter((p) => p.name.toLowerCase().includes(cleanQuery))
  return copy(results)
}

// The house's most recent order (open, placed or delivered), or null if none yet.
export async function getCurrentOrder(houseId: string): Promise<Order | null> {
  const houseOrders = orders.filter((o) => o.houseId === houseId)
  if (houseOrders.length === 0) {
    return null
  }
  const newest = houseOrders[houseOrders.length - 1]
  return copy(newest)
}

export async function startOrder(houseId: string, memberId: string): Promise<Order> {
  const newOrder: Order = {
    id: makeId('o'),
    houseId: houseId,
    status: 'open',
    startedBy: memberId,
    items: [],
    stillAdding: [],
    tax: 0,
  }
  orders.push(newOrder)
  return copy(newOrder)
}

export async function addItem(orderId: string, memberId: string, product: Product): Promise<Order> {
  const order = findOpenOrder(orderId)

  // If this member already added this product, add one more instead of a new line.
  const existingItem = order.items.find(
    (item) => item.memberId === memberId && item.product.id === product.id,
  )

  if (existingItem) {
    existingItem.quantity += 1
  } else {
    order.items.push({
      id: makeId('i'),
      product: product,
      memberId: memberId,
      quantity: 1,
    })
  }

  return copy(order)
}

// A quantity of 0 or less removes the item.
export async function changeQuantity(orderId: string, itemId: string, quantity: number): Promise<Order> {
  const order = findOpenOrder(orderId)

  if (quantity <= 0) {
    order.items = order.items.filter((item) => item.id !== itemId)
  } else {
    const item = order.items.find((i) => i.id === itemId)
    if (item) {
      item.quantity = quantity
    }
  }

  return copy(order)
}

export async function removeItem(orderId: string, itemId: string): Promise<Order> {
  return changeQuantity(orderId, itemId, 0)
}

// The "Wait, I'm still adding" toggle.
export async function setStillAdding(orderId: string, memberId: string, isAdding: boolean): Promise<Order> {
  const order = findOpenOrder(orderId)

  // Remove the member first, then add them back if the toggle is on.
  order.stillAdding = order.stillAdding.filter((id) => id !== memberId)
  if (isAdding) {
    order.stillAdding.push(memberId)
  }

  return copy(order)
}

export async function placeOrder(orderId: string, memberId: string): Promise<Order> {
  const order = findOpenOrder(orderId)

  if (order.startedBy !== memberId) {
    throw new Error('Only the person who started the order can place it.')
  }
  const subtotal = getOrderSubtotal(order.items)
  if (subtotal < DELIVERY_MINIMUM) {
    throw new Error('The order must be at least $' + DELIVERY_MINIMUM + '.')
  }

  order.status = 'placed'
  order.tax = roundMoney(subtotal * TAX_RATE)
  order.stillAdding = []

  return copy(order)
}

// MOCK: in real life Walmart tells us when it is delivered.
// Here a button does it, so the bill split can be shown.
export async function markDelivered(orderId: string): Promise<Order> {
  const order = orders.find((o) => o.id === orderId)
  if (!order || order.status !== 'placed') {
    throw new Error('Only a placed order can be marked delivered.')
  }

  order.status = 'delivered'

  // Save the bill split as an expense, so it shows up in everyone's balances.
  const shares = splitBill(order.items, order.tax)
  const total = roundMoney(getOrderSubtotal(order.items) + order.tax)
  expenses.push({
    id: makeId('e'),
    houseId: order.houseId,
    description: 'Walmart group order',
    amount: total,
    paidBy: order.startedBy,
    splits: shares.map((share) => ({ memberId: share.memberId, amount: share.total })),
    date: todayString(),
  })

  return copy(order)
}

function findOpenOrder(orderId: string): Order {
  const order = orders.find((o) => o.id === orderId)
  if (!order) {
    throw new Error('Order not found.')
  }
  if (order.status !== 'open') {
    throw new Error('This order has already been placed.')
  }
  return order
}
