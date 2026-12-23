import { createContext, useContext, useEffect, useState } from 'react'
import { setUnauthorizedHandler } from '../services/apiClient.js'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authApi.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
    })

    const controller = new AbortController()

    async function hydrateSession() {
      try {
        const currentUser = await getCurrentUser(controller.signal)
        setUser(currentUser)
      } catch (err) {
        if (err.name === 'AbortError') return
        setUser(null)
      } finally {
        if (!controller.signal.aborted) {
          setIsAuthLoading(false)
        }
      }
    }

    hydrateSession()
    return () => {
      controller.abort()
      setUnauthorizedHandler(null)
    }
  }, [])

  async function login(credentials) {
    const loggedInUser = await loginUser(credentials)
    setUser(loggedInUser)
    return loggedInUser
  }

  async function register(details) {
    const createdUser = await registerUser(details)
    setUser(createdUser)
    return createdUser
  }

  async function logout() {
    try {
      await logoutUser()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
