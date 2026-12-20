import { createContext } from 'react'
import type { House, User } from '../types'

// Everything about "who is logged in" that pages can use.
export type AuthContextValue = {
  user: User | null
  house: House | null
  isLoading: boolean // true while we check if someone was already logged in
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  joinHouse: (joinCode: string) => Promise<void>
  createHouse: (houseName: string) => Promise<void>
  refreshHouse: () => Promise<void>
}

// The "box" that holds the value. AuthProvider fills it in.
export const AuthContext = createContext<AuthContextValue | null>(null)
