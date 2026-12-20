import type { Expense } from '../types'
import { roundMoney } from './money'

// How much money is between you and one other member.
// amount > 0 means they owe you.
// amount < 0 means you owe them.
export type Balance = {
  memberId: string
  amount: number
}

// Goes through every expense and works out, for each other member,
// how much they owe you or you owe them.
export function getBalances(expenses: Expense[], myId: string): Balance[] {
  // amountByMember looks like { u2: -12, u3: 8 }
  const amountByMember: Record<string, number> = {}

  function addAmount(memberId: string, amount: number) {
    if (amountByMember[memberId] === undefined) {
      amountByMember[memberId] = 0
    }
    amountByMember[memberId] += amount
  }

  for (const expense of expenses) {
    if (expense.paidBy === myId) {
      // I paid, so everyone else in the split owes me their part.
      for (const split of expense.splits) {
        if (split.memberId !== myId) {
          addAmount(split.memberId, split.amount)
        }
      }
    } else {
      // Someone else paid. If I'm in the split, I owe them my part.
      for (const split of expense.splits) {
        if (split.memberId === myId) {
          addAmount(expense.paidBy, -split.amount)
        }
      }
    }
  }

  // Turn the object into a list, skipping anyone who is settled up (0).
  const balances: Balance[] = []
  for (const memberId of Object.keys(amountByMember)) {
    const amount = roundMoney(amountByMember[memberId])
    if (amount !== 0) {
      balances.push({ memberId: memberId, amount: amount })
    }
  }

  return balances
}
