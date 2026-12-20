import type { OrderItem } from '../types'
import { roundMoney } from './money'

// Walmart's free delivery minimum.
export const DELIVERY_MINIMUM = 35

// Mock sales tax rate. The real tax comes from Walmart later.
export const TAX_RATE = 0.08

export function getItemTotal(item: OrderItem): number {
  return roundMoney(item.product.price * item.quantity)
}

// Adds up every item in the order, before tax.
export function getOrderSubtotal(items: OrderItem[]): number {
  let total = 0
  for (const item of items) {
    total += item.product.price * item.quantity
  }
  return roundMoney(total)
}

// One member's part of the order, used for the grouped list.
export type MemberItems = {
  memberId: string
  items: OrderItem[]
  subtotal: number
}

// Groups items by who added them, keeping the order of memberIds.
export function groupItemsByMember(items: OrderItem[], memberIds: string[]): MemberItems[] {
  const groups: MemberItems[] = []

  for (const memberId of memberIds) {
    const memberItems = items.filter((item) => item.memberId === memberId)

    if (memberItems.length > 0) {
      groups.push({
        memberId: memberId,
        items: memberItems,
        subtotal: getOrderSubtotal(memberItems),
      })
    }
  }

  return groups
}

// The ids of everyone who has at least one item in the order.
export function getMembersWithItems(items: OrderItem[]): string[] {
  const memberIds: string[] = []
  for (const item of items) {
    if (!memberIds.includes(item.memberId)) {
      memberIds.push(item.memberId)
    }
  }
  return memberIds
}
