import type { OrderItem } from '../types'
import { roundMoney } from './money'

// What one member owes for a delivered group order.
export type BillShare = {
  memberId: string
  itemsTotal: number // the price of the items they added
  taxShare: number // their equal part of the tax
  total: number // itemsTotal + taxShare
}

// Splits a delivered order's bill.
// Rules:
// 1. Everyone pays for the items they added.
// 2. Tax is divided equally, but only among members who added items.
//    Someone who added nothing pays nothing.
// The member whose card paid is in the list too. The page shows
// everyone else as owing that member.
export function splitBill(items: OrderItem[], tax: number): BillShare[] {
  // Step 1: add up each member's items.
  // itemsTotalByMember looks like { u1: 11.46, u2: 13.99 }
  const itemsTotalByMember: Record<string, number> = {}

  for (const item of items) {
    const itemTotal = item.product.price * item.quantity

    if (itemsTotalByMember[item.memberId] === undefined) {
      itemsTotalByMember[item.memberId] = 0
    }
    itemsTotalByMember[item.memberId] += itemTotal
  }

  // Step 2: only the members who added items share the tax.
  const memberIds = Object.keys(itemsTotalByMember)
  if (memberIds.length === 0) {
    return []
  }
  const taxShare = roundMoney(tax / memberIds.length)

  // Step 3: build one share per member.
  const shares: BillShare[] = []
  for (const memberId of memberIds) {
    const itemsTotal = roundMoney(itemsTotalByMember[memberId])

    shares.push({
      memberId: memberId,
      itemsTotal: itemsTotal,
      taxShare: taxShare,
      total: roundMoney(itemsTotal + taxShare),
    })
  }

  return shares
}
