export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Today's date as "YYYY-MM-DD", in the user's own timezone.
export function todayString(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

// Turns "2026-12-14" into "Dec 14".
export function formatDate(date: string): string {
  // Adding a time makes the browser read it as local time, not UTC.
  const parsed = new Date(date + 'T00:00:00')
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
