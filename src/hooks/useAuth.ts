import { useEffect, useState } from 'react'
import { login, signup, validateSession, type User } from '../api'

const TOKEN_KEY = 'catalog-token'
const USER_KEY = 'catalog-user'

export function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!token) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      return
    }

    localStorage.setItem(TOKEN_KEY, token)
    let active = true
    validateSession(token)
      .then((validatedUser) => {
        if (active) {
          setUser(validatedUser)
          localStorage.setItem(USER_KEY, JSON.stringify(validatedUser))
        }
      })
      .catch(() => {
        if (active) {
          setToken(null)
          setUser(null)
        }
      })

    return () => {
      active = false
    }
  }, [token])

  async function signIn(email: string, password: string) {
    const response = await login(email, password)
    const authenticatedUser = await validateSession(response.token)
    setToken(response.token)
    setUser(authenticatedUser)
    return authenticatedUser
  }

  async function signUp(email: string, password: string) {
    await signup(email, password)
  }

  function signOut() {
    setToken(null)
    setUser(null)
  }

  return { token, user, signIn, signUp, signOut }
}
