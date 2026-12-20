import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../context/useAuth'

type RequireAuthProps = {
  children: ReactNode
  needsHouse: boolean // true for the main pages, false for the Join House page
}

// A "guard" around pages that need you to be logged in.
// - Not logged in: send to /login
// - Logged in, no house yet (and the page needs one): send to /join
// - Otherwise: show the page
export function RequireAuth({ children, needsHouse }: RequireAuthProps) {
  const { user, house, isLoading } = useAuth()

  // Still checking if someone was logged in before. Show nothing for a moment.
  if (isLoading) {
    return null
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (needsHouse && !house) {
    return <Navigate to="/join" replace />
  }

  return children
}
