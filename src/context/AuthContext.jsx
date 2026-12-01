import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { HeartPulse } from 'lucide-react'
import { getCurrentUser, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((current) => {
        if (active) setUser(current)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const next = await loginRequest(email, password)
    setUser(next)
    return next
  }, [])

  const register = useCallback(async (payload) => {
    const next = await registerRequest(payload)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(async () => {
    await logoutRequest()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="grid min-h-screen place-items-center bg-slate-50">
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-sky-600 text-white">
              <HeartPulse size={22} />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-700">Cargando NUBA</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
