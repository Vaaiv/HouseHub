import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import * as housesApi from '../api/houses'
import type { House, User } from '../types'
import { AuthContext } from './AuthContext'

// We remember the logged-in user's id in the browser, so a refresh keeps you logged in.
const STORAGE_KEY = 'househub-user-id'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [house, setHouse] = useState<House | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Runs once when the app starts: was someone already logged in?
  useEffect(() => {
    async function restoreLogin() {
      const savedUserId = localStorage.getItem(STORAGE_KEY)

      if (savedUserId) {
        const savedUser = await authApi.getUserById(savedUserId)
        if (savedUser) {
          setUser(savedUser)
          if (savedUser.houseId) {
            setHouse(await housesApi.getHouse(savedUser.houseId))
          }
        }
      }

      setIsLoading(false)
    }

    restoreLogin()
  }, [])

  async function login(email: string, password: string) {
    const loggedInUser = await authApi.login(email, password)
    localStorage.setItem(STORAGE_KEY, loggedInUser.id)
    setUser(loggedInUser)

    if (loggedInUser.houseId) {
      setHouse(await housesApi.getHouse(loggedInUser.houseId))
    } else {
      setHouse(null)
    }
  }

  async function signup(name: string, email: string, password: string) {
    const newUser = await authApi.signup(name, email, password)
    localStorage.setItem(STORAGE_KEY, newUser.id)
    setUser(newUser)
    setHouse(null)
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setHouse(null)
  }

  async function joinHouse(joinCode: string) {
    if (!user) {
      throw new Error('Log in first.')
    }
    const joinedHouse = await housesApi.joinHouse(user.id, joinCode)
    setHouse(joinedHouse)
    setUser({ ...user, houseId: joinedHouse.id })
  }

  async function createHouse(houseName: string) {
    if (!user) {
      throw new Error('Log in first.')
    }
    const newHouse = await housesApi.createHouse(user.id, houseName)
    setHouse(newHouse)
    setUser({ ...user, houseId: newHouse.id })
  }

  // Reloads the house, for example to see new members.
  async function refreshHouse() {
    if (user && user.houseId) {
      setHouse(await housesApi.getHouse(user.houseId))
    }
  }

  const value = {
    user,
    house,
    isLoading,
    login,
    signup,
    logout,
    joinHouse,
    createHouse,
    refreshHouse,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
