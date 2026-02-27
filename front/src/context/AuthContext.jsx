import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginApi } from '../api/auth'
import { switchMode as switchModeApi } from '../api/gestor'
import { parseJWT } from '../utils/jwt'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [activeMode, setActiveMode] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      const claims = parseJWT(token)
      if (claims && claims.exp * 1000 > Date.now()) {
        setUser({ id: claims.user_id, email: claims.email, role: claims.role })
        setActiveMode(claims.active_mode || claims.role)
      } else {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await loginApi(email, password)
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    const claims = parseJWT(data.access_token)
    const modo = claims?.active_mode || data.user.role
    setUser(data.user)
    setActiveMode(modo)
    return data
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
    setActiveMode(null)
  }

  const switchMode = async () => {
    try {
      const { data } = await switchModeApi()
      localStorage.setItem('access_token', data.access_token)
      setActiveMode(data.active_mode)
      return data.active_mode
    } catch (err) {
      console.error('Error en switchMode:', err)
      throw err
    }
  }

  return (
    <AuthContext.Provider value={{ user, activeMode, loading, login, logout, switchMode }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
