import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { CITIES, DEMO_ACCOUNTS, DEMO_PASSWORD, MODALITIES, SPECIALTIES } from '../constants.js'
import { homeForRole, safeInternalPath } from '../utils/format.js'
import { btnGhost, btnPrimary, inputClass, labelClass } from '../utils/ui.js'
import { usePageTitle } from '../utils/usePageTitle.js'

const roles = [
  { id: 'patient', label: 'Paciente' },
  { id: 'doctor', label: 'Médico' },
  { id: 'admin', label: 'Admin' },
]

const emptyForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  city: '',
  specialty: 'Medicina General',
  price: '',
  cmp: '',
  clinic: '',
  address: '',
  bio: '',
  modalities: ['presencial'],
}

export default function Auth() {
  usePageTitle('Ingresar')
  const { user, login, register } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('modo') === 'registro' ? 'register' : 'login')
  const [role, setRole] = useState(roles.some((item) => item.id === params.get('rol')) ? params.get('rol') : 'patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function destination(nextUser) {
    return safeInternalPath(params.get('redirect'), homeForRole(nextUser.role))
  }

  async function onLogin(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const next = await login(email, password)
      push(`Hola, ${next.name.split(' ')[0]}`, 'success')
      navigate(destination(next))
    } catch (err) {
      setError(err.message)
      push(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  async function onRegister(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const next = await register({ ...form, role })
      push('Cuenta creada', 'success')
      navigate(destination(next))
    } catch (err) {
      setError(err.message)
      push(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  async function quickLogin(account) {
    setBusy(true)
    setError('')
    try {
      const next = await login(account.email, DEMO_PASSWORD)
      push(`Entraste como ${account.label.toLowerCase()}`, 'success')
      navigate(homeForRole(next.role) === '/' && next.role === 'patient' ? '/' : homeForRole(next.role))
    } catch (err) {
      setError(err.message)
      push(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function toggleModality(id) {
    setForm((current) => {
      const exists = current.modalities.includes(id)
      return {
        ...current,
        modalities: exists ? current.modalities.filter((item) => item !== id) : [...current.modalities, id],
      }
    })
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <section>
        <p className="text-sm font-semibold text-sky-700">Acceso a NUBA</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          {mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-slate-600">
          Pacientes reservan citas, médicos gestionan su agenda y el administrador verifica nuevos perfiles.
        </p>
        {user ? (
          <p className="mt-4 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-800">
            Sesión actual: {user.name}. Puedes cambiar de perfil con el acceso rápido.
          </p>
        ) : null}

        <div className="mt-6 flex rounded-xl bg-slate-100 p-1">
          <button type="button" onClick={() => { setMode('login'); setError('') }} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            Ingresar
          </button>
          <button type="button" onClick={() => { setMode('register'); setError('') }} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            Registrarme
          </button>
        </div>

        {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

        {mode === 'login' ? (
          <form onSubmit={onLogin} className="mt-5 space-y-4">
            <label className="block">
              <span className={labelClass}>Correo</span>
              <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Contraseña</span>
              <input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
            </label>
            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy ? 'Ingresando...' : 'Ingresar'}</button>
          </form>
        ) : (
          <form onSubmit={onRegister} className="mt-5 space-y-4">
            <div>
              <span className={labelClass}>Rol</span>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={role === item.id}
                    onClick={() => setRole(item.id)}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold ${role === item.id ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className={labelClass}>Nombre completo</span>
              <input required value={form.name} onChange={(event) => update('name', event.target.value)} className={inputClass} placeholder="María Quispe" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Correo</span>
                <input type="email" required autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Contraseña</span>
                <input type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={(event) => update('password', event.target.value)} className={inputClass} />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Teléfono</span>
                <input value={form.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} placeholder="951000000" />
              </label>
              <label className="block">
                <span className={labelClass}>Ciudad</span>
                <select value={form.city} onChange={(event) => update('city', event.target.value)} className={inputClass} required={role === 'doctor'}>
                  <option value="">Selecciona</option>
                  {CITIES.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>

            {role === 'doctor' ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">Perfil profesional</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Especialidad</span>
                    <select value={form.specialty} onChange={(event) => update('specialty', event.target.value)} className={inputClass}>
                      {SPECIALTIES.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className={labelClass}>Precio por cita (S/)</span>
                    <input type="number" min="1" required value={form.price} onChange={(event) => update('price', event.target.value)} className={inputClass} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Colegiatura (CMP)</span>
                    <input required value={form.cmp} onChange={(event) => update('cmp', event.target.value)} className={inputClass} placeholder="45821" />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Consultorio o clínica</span>
                    <input required value={form.clinic} onChange={(event) => update('clinic', event.target.value)} className={inputClass} />
                  </label>
                </div>
                <label className="block">
                  <span className={labelClass}>Dirección</span>
                  <input required value={form.address} onChange={(event) => update('address', event.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className={labelClass}>Presentación</span>
                  <textarea value={form.bio} onChange={(event) => update('bio', event.target.value)} className={inputClass} rows={3} />
                </label>
                <fieldset>
                  <legend className={labelClass}>Modalidad</legend>
                  <div className="flex flex-wrap gap-3">
                    {MODALITIES.map((item) => (
                      <label key={item.id} className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" checked={form.modalities.includes(item.id)} onChange={() => toggleModality(item.id)} />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p className="text-xs text-slate-500">Tu perfil quedará pendiente hasta que un administrador lo apruebe.</p>
              </div>
            ) : null}

            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy ? 'Creando cuenta...' : 'Crear cuenta'}</button>
          </form>
        )}
      </section>

      <aside className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-slate-900">Acceso rápido demo</h2>
        <p className="mt-1 text-sm text-slate-500">Contraseña de demostración: {DEMO_PASSWORD}</p>
        <div className="mt-4 space-y-3">
          {DEMO_ACCOUNTS.map((account) => (
            <button key={account.email} type="button" disabled={busy} onClick={() => quickLogin(account)} className={`${btnGhost} w-full justify-between`}>
              <span className="text-left">
                <span className="block">{account.label}</span>
                <span className="block text-xs font-normal text-slate-500">{account.email}</span>
              </span>
              <span className="text-xs text-sky-700">{account.hint}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-400">
          ¿Buscas un especialista? <Link to="/buscar" className="font-semibold text-sky-700">Ir al directorio</Link>
        </p>
      </aside>
    </div>
  )
}
