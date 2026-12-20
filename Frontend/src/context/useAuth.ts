import { useContext } from 'react'
import { AuthContext } from './AuthContext'

// Any component can call useAuth() to get the logged-in user and the auth functions.
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return value
}

// For pages that only show when you are logged in AND in a house
// (Dashboard, Order, Expenses, Chores). RequireAuth makes sure of that,
// so here we can promise TypeScript that user and house are not null.
export function useCurrentHouse() {
  const { user, house } = useAuth()
  if (!user || !house) {
    throw new Error('This page needs a logged-in user who is in a house.')
  }
  return { user, house }
}
