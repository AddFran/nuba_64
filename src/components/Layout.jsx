import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import { resetDb } from '../services/db.js'
import { useToast } from '../context/ToastContext.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const { push } = useToast()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  function handleResetDemo() {
    resetDb()
    push('Datos demo reiniciados correctamente', 'success')
    window.location.reload()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-800">NUBA</p>
            <p>Reservas médicas en Lima, Arequipa y Puno.</p>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
            title="Restaurar datos iniciales de doctores y citas"
          >
            Reiniciar datos demo
          </button>
        </div>
      </footer>
    </div>
  )
}
