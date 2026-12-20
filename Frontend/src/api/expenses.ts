// Shared expenses.

import { copy, expenses, makeId } from '../mockData'
import type { Expense, Split } from '../types'
import { todayString } from '../utils/dates'
import { roundMoney } from '../utils/money'

// Newest first.
export async function getExpenses(houseId: string): Promise<Expense[]> {
  const houseExpenses = expenses.filter((e) => e.houseId === houseId)
  const newestFirst = [...houseExpenses].reverse()
  return copy(newestFirst)
}

export type NewExpense = {
  houseId: string
  description: string
  amount: number
  paidBy: string
  splitBetween: string[] // member ids who share this cost equally
}

export async function addExpense(input: NewExpense): Promise<Expense> {
  if (input.description.trim().length === 0) {
    throw new Error('Please describe the expense.')
  }
  if (!(input.amount > 0)) {
    throw new Error('Amount must be more than $0.')
  }
  if (input.splitBetween.length === 0) {
    throw new Error('Pick at least one person to split with.')
  }

  // Split equally. Each person's part is rounded to the cent.
  const eachPays = roundMoney(input.amount / input.splitBetween.length)
  const splits: Split[] = input.splitBetween.map((memberId) => ({
    memberId: memberId,
    amount: eachPays,
  }))

  const newExpense: Expense = {
    id: makeId('e'),
    houseId: input.houseId,
    description: input.description.trim(),
    amount: roundMoney(input.amount),
    paidBy: input.paidBy,
    splits: splits,
    date: todayString(),
  }
  expenses.push(newExpense)

  return copy(newExpense)
}
