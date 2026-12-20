// Login and sign up.
// MOCK: passwords are not checked. Later these become fetch() calls
// to the backend, and the pages that use them do not change.

import { copy, makeId, users } from '../mockData'
import type { User } from '../types'

export async function login(email: string, password: string): Promise<User> {
  if (password.length === 0) {
    throw new Error('Please enter your password.')
  }

  const user = users.find((u) => u.email === email.trim().toLowerCase())
  if (!user) {
    throw new Error('No account found with that email.')
  }

  return copy(user)
}

export async function signup(name: string, email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase()

  if (name.trim().length === 0) {
    throw new Error('Please enter your name.')
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }

  const existing = users.find((u) => u.email === cleanEmail)
  if (existing) {
    throw new Error('An account with that email already exists.')
  }

  const newUser: User = {
    id: makeId('u'),
    name: name.trim(),
    email: cleanEmail,
    houseId: null,
  }
  users.push(newUser)

  return copy(newUser)
}

// Used to stay logged in after a page refresh.
export async function getUserById(userId: string): Promise<User | null> {
  const user = users.find((u) => u.id === userId)
  if (!user) {
    return null
  }
  return copy(user)
}
