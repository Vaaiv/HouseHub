// Rounds to whole cents, so 12.3456 becomes 12.35.
export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100
}

// Turns 12.5 into "$12.50".
export function formatMoney(amount: number): string {
  return '$' + amount.toFixed(2)
}
