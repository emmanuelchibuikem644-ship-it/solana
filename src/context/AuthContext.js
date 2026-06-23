'use client'
import { createContext, useContext, useState } from 'react'
import { getUser, saveUser, createUser, resetDailyIfNeeded } from '@/lib/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [email, setEmail] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const login = (em, pass) => {
    const u = getUser(em)
    if (!u || u.pass !== pass) return false
    const fresh = resetDailyIfNeeded({ ...u })
    setEmail(em); setUser(fresh); saveUser(em, fresh)
    showToast('Welcome back, ' + fresh.name.split(' ')[0] + '! 👋', 'success')
    return true
  }

  const register = (data) => {
    const result = createUser(data)
    if (result.error) { showToast(result.error, 'error'); return false }
    setEmail(data.email); setUser(result.user)
    showToast('Welcome to Solana! 🎉', 'success')
    return true
  }

  const logout = () => {
    if (email && user) saveUser(email, user)
    setUser(null); setEmail(null)
    showToast('Logged out successfully', 'info')
  }

  const updateUser = (updates) => {
    const updated = { ...user, ...updates }
    setUser(updated)
    if (email) saveUser(email, updated)
    return updated
  }

  return (
    <AuthContext.Provider value={{ user, email, login, register, logout, updateUser, showToast, toast }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
