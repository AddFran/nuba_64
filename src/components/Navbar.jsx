import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { HeartPulse, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { homeForRole, initials } from '../utils/format.js'

const roleLabel = {
  patient: 'Paciente',
  doctor: 'Médico',
  admin: 'Admin',
}

function linkClass({ isActive }) {
  return `text-sm font-semibold ${isActive ? 'text-sky-700' : 'text-slate-600 hover:text-slate-900'}`
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  async function handleLogout() {
    setBusy(true)
    try {
      await logout()
      push('Sesión cerrada', 'info')
      navigate('/')
    } finally {
      setBusy(false)
    }
  }

  const dashboard = user ? { to: homeForRole(user.role), label: user.role === 'patient' ? 'Mis citas' : user.role === 'doctor' ? 'Mi consultorio' : 'Administración' } : null
  if (user?.role === 'patient') dashboard.to = '/paciente/citas'

  const links = (
    <>
      <NavLink to="/" className={linkClass} end>Inicio</NavLink>
      <NavLink to="/buscar" className={linkClass}>Buscar</NavLink>
      {dashboard ? <NavLink to={dashboard.to} className={linkClass}>{dashboard.label}</NavLink> : null}
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <NavLink to="/" className="flex shrink-0 items-center gap-2 font-extrabold tracking-tight text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-600 text-white">
            <HeartPulse size={18} />
          </span>
          NUBA
        </NavLink>

        <nav className="hidden items-center gap-6 md:flex">{links}</nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{roleLabel[user.role]}</p>
              </div>
              <button type="button" onClick={handleLogout} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <LogOut size={16} />
                Salir
              </button>
            </>
          ) : (
            <NavLink to="/auth" className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
              Ingresar
            </NavLink>
          )}
        </div>

        <button type="button" className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open ? (
        <div className="space-y-4 border-t border-slate-200 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">{links}</nav>
          {user ? (
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">{initials(user.name)}</span>
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-slate-500">{roleLabel[user.role]}</p>
                </div>
              </div>
              <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                <LogOut size={16} /> Salir
              </button>
            </div>
          ) : (
            <NavLink to="/auth" className="inline-flex rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white">
              Ingresar
            </NavLink>
          )}
        </div>
      ) : null}
    </header>
  )
}
