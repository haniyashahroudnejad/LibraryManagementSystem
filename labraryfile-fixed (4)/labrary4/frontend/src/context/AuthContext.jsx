import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    localStorage.clear()
    setLoading(false)
  }, [])

  const refreshUnread = async () => {
    try {
      const { data } = await api.get('/notifications/unread_count/')
      setUnreadCount(data.count || 0)
    } catch {
    }
  }

  useEffect(() => {
    if (!user) {
      setUnreadCount(0)
      return
    }
    refreshUnread()
    const interval = setInterval(refreshUnread, 20000)
    return () => clearInterval(interval)
  }, [user])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login/', { username, password })
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    await api.post('/auth/register/', payload)
    return login(payload.username, payload.password)
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
  }

  const refreshProfile = async () => {
    const { data } = await api.get('/auth/profile/')
    setUser(data)
  }

  const isAdmin = !!user && (user.role === 'admin')

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, refreshProfile, unreadCount, refreshUnread }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
