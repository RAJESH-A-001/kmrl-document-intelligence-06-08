import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  clearToken,
  getCurrentUser,
  getToken,
  loginUser,
  logoutUser,
  registerUser,
  setToken,
} from '../services/api'
import type { User } from '../types'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: {
    email: string
    password: string
    full_name: string
    department?: string
  }) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      if (!getToken()) {
        setIsLoading(false)
        return
      }
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        clearToken()
      } finally {
        setIsLoading(false)
      }
    }
    restoreSession()
  }, [])

  const login = async (email: string, password: string) => {
    const response = await loginUser({ email, password })
    setToken(response.access_token)
    setUser(response.user)
  }

  const register = async (payload: {
    email: string
    password: string
    full_name: string
    department?: string
  }) => {
    const response = await registerUser(payload)
    setToken(response.access_token)
    setUser(response.user)
  }

  const logout = async () => {
    try {
      await logoutUser()
    } finally {
      clearToken()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
