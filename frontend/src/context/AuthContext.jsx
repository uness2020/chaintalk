import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ct_token')
    if (token) {
      // Verify token with backend
      api.get('/auth/me')
        .then(res => setUser(res.data.user))
        .catch(() => localStorage.removeItem('ct_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const loginWithWallet = async (address, signature, message) => {
    const res = await api.post('/auth/wallet-login', { address, signature, message })
    console.log('[Auth] Login response:', res.data)
    console.log('[Auth] Token received:', res.data.token ? 'yes' : 'no')
    localStorage.setItem('ct_token', res.data.token)
    setUser(res.data.user)
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('ct_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginWithWallet, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
