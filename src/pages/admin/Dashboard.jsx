import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ban, CheckCircle, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { getAllAppointments } from '../../services/appointmentService.js'
import { getAllUsers } from '../../services/authService.js'
import { getDoctors, verifyDoctor } from '../../services/doctorService.js'
import { avatarClass, formatFullDate, initials, money, statusLabel, toneForStatus } from '../../utils/format.js'
import Badge from '../../components/Badge.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { btnDanger, btnPrimary } from '../../utils/ui.js'
import { usePageTitle } from '../../utils/usePageTitle.js'

export default function AdminDashboard() {
  usePageTitle('Administración · NUBA')
  const { user } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState([])
  const [users, setUsers] = useState([])
  const [appointments, setAppointments] = useState([])
  const [tab, setTab] = useState('pending')

  const loadData = async () => {
    try {
      const [docsData, usersData, appsData] = await Promise.all([
        getDoctors({ includeAll: true }),
        getAllUsers(),
        getAllAppointments(),
      ])
      setDoctors(docsData)
      setUsers(usersData)
      setAppointments(appsData)
    } catch (error) {
      push(error.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleVerify = async (doctorId, action) => {
    try {
      await verifyDoctor(doctorId, action)
      push(action === 'approve' ? 'Médico aprobado y verificado' : 'Estado del médico actualizado', 'success')
      loadData()
    } catch (error) {
      push(error.message, 'error')
    }
  }

  if (loading) return <Spinner label="Cargando panel de administración..." />

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          title="Acceso restringido"
          text="Esta sección es exclusiva para administradores de la plataforma."
          action={
            <button type="button" onClick={() => navigate('/auth')} className={btnPrimary}>
              Ingresar con cuenta admin demo
            </button>
          }
        />
      </div>
    )
  }

  const pendingDoctors = doctors.filter((d) => d.status === 'pending' || !d.verified)
  const activeDoctors = doctors.filter((d) => d.status === 'active' && d.verified)
  const totalRevenue = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, a) => sum + Number(a.price || 0), 0)
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-sky-600" />
              <h1 className="text-2xl font-bold text-slate-900">Panel de Administración</h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">Supervisa profesionales, verifica colegiaturas y revisa la actividad general de NUBA.</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="sky">Admin: {user.name}</Badge>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Médicos Registrados</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{doctors.length}</p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">{activeDoctors.length} activos / {pendingDoctors.length} pendientes</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Usuarios Totales</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{users.length}</p>
            <p className="mt-1 text-xs text-slate-500 font-medium">Pacientes, médicos y admins</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Citas en Plataforma</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{appointments.length}</p>
            <p className="mt-1 text-xs text-sky-600 font-medium">{appointments.filter(a => a.status === 'scheduled').length} programadas</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Volumen Atendido</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{money(totalRevenue)}</p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">En consultas completadas</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab('pending')}
            className={`border-b-2 px-6 py-3 text-sm font-semibold transition ${
              tab === 'pending'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Pendientes de Verificación ({pendingDoctors.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('doctors')}
            className={`border-b-2 px-6 py-3 text-sm font-semibold transition ${
              tab === 'doctors'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Todos los Médicos ({doctors.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`border-b-2 px-6 py-3 text-sm font-semibold transition ${
              tab === 'users'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Usuarios ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('appointments')}
            className={`border-b-2 px-6 py-3 text-sm font-semibold transition ${
              tab === 'appointments'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Historial de Citas ({appointments.length})
          </button>
        </div>
      </div>
      {tab === 'pending' && (
        <div>
          {pendingDoctors.length === 0 ? (
            <EmptyState
              title="No hay médicos pendientes"
              text="Todos los profesionales registrados han sido verificados y aprobados."
            />
          ) : (
            <div className="space-y-4">
              {pendingDoctors.map((doc) => (
                <div key={doc.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-bold ${avatarClass(doc.name)}`}>
                      {initials(doc.name)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                        <Badge tone="amber">Pendiente de aprobación</Badge>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-sky-600">{doc.specialty} · {doc.clinic} ({doc.city})</p>
                      <p className="mt-1 text-xs text-slate-500">CMP: {doc.cmp} | Teléfono: {doc.phone || 'No registrado'} | Precio: {money(doc.price)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerify(doc.id, 'approve')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Aprobar Médico
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {tab === 'doctors' && (
        <div className="space-y-4">
          {doctors.map((doc) => (
            <div key={doc.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-bold ${avatarClass(doc.name)}`}>
                  {initials(doc.name)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                    <Badge tone={doc.status === 'active' ? 'emerald' : 'rose'}>{statusLabel(doc.status)}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-sky-600">{doc.specialty} · {doc.clinic} ({doc.city})</p>
                  <p className="mt-1 text-xs text-slate-500">CMP: {doc.cmp} | Valoración: {doc.rating} ({doc.reviewCount} reseñas)</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {doc.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleVerify(doc.id, 'suspend')}
                    className={btnDanger}
                  >
                    <Ban className="h-4 w-4" />
                    Suspender
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleVerify(doc.id, 'reactivate')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Reactivar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          {users.map((u) => (
            <div key={u.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold ${avatarClass(u.name)}`}>
                  {initials(u.name)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{u.name}</h3>
                    <Badge tone={u.role === 'admin' ? 'sky' : u.role === 'doctor' ? 'emerald' : 'slate'}>
                      {u.role === 'admin' ? 'Administrador' : u.role === 'doctor' ? 'Médico' : 'Paciente'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{u.email} | {u.phone || 'Sin teléfono'} | {u.city || 'Sin ciudad'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'appointments' && (
        <div className="space-y-4">
          {appointments.map((item) => (
            <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{item.patientName} → {item.doctorName}</h3>
                  <Badge tone={toneForStatus(item.status)}>{statusLabel(item.status)}</Badge>
                  <Badge tone="slate">{item.specialty}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">Fecha: {formatFullDate(item.date)} a las {item.time} hrs | Sede: {item.clinic} ({item.city})</p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-slate-900">{money(item.price)}</p>
                <p className="text-[10px] text-slate-400">Mod.: {item.modality}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
