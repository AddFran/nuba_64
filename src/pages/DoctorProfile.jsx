import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Award, Briefcase, GraduationCap, MapPin, Phone, Video } from 'lucide-react'
import { BadgeCheck } from 'lucide-react'
import Badge from '../components/Badge.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Spinner from '../components/Spinner.jsx'
import StarRating from '../components/StarRating.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { createAppointment } from '../services/appointmentService.js'
import { getDoctorById } from '../services/doctorService.js'
import { avatarClass, formatFullDate, initials, modalityLabel, money, statusLabel } from '../utils/format.js'
import { btnPrimary, inputClass } from '../utils/ui.js'
import { usePageTitle } from '../utils/usePageTitle.js'

export default function DoctorProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { push } = useToast()
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modality, setModality] = useState('presencial')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [saving, setSaving] = useState(false)
  const [askAuth, setAskAuth] = useState(false)

  usePageTitle(doctor?.name || 'Profesional')

  useEffect(() => {
    let active = true
    setLoading(true)
    getDoctorById(id)
      .then((data) => {
        if (!active) return
        setDoctor(data)
        setModality(data?.modalities?.[0] ?? 'presencial')
        setDate('')
        setTime('')
        setAskAuth(false)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const bookable = Boolean(doctor?.verified && doctor?.status === 'active')
  const openDays = useMemo(
    () => (doctor?.schedule ?? []).filter((day) => day.slots.some((slot) => slot.available && !slot.booked)),
    [doctor],
  )
  const times = useMemo(() => {
    const day = doctor?.schedule?.find((item) => item.date === date)
    return (day?.slots ?? []).filter((slot) => slot.available && !slot.booked)
  }, [doctor, date])

  async function confirmBooking() {
    if (!bookable) return
    if (!user) {
      setAskAuth(true)
      return
    }
    if (user.role !== 'patient') {
      push('Solo una cuenta de paciente puede reservar una cita', 'error')
      return
    }
    if (!date || !time) {
      push('Elige un día y una hora', 'error')
      return
    }
    setSaving(true)
    try {
      await createAppointment({
        patientId: user.id,
        doctorId: doctor.id,
        date,
        time,
        modality,
      })
      push('Cita reservada', 'success')
      navigate('/paciente/citas')
    } catch (error) {
      push(error.message, 'error')
      const fresh = await getDoctorById(doctor.id)
      setDoctor(fresh)
      setTime('')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Cargando perfil..." />
  if (!doctor) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState title="No encontramos este perfil" action={<Link to="/buscar" className={btnPrimary}>Volver a la búsqueda</Link>} />
      </div>
    )
  }

  const redirect = encodeURIComponent(`/doctor/${doctor.id}`)

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-3">
      <div className="order-2 space-y-6 lg:order-1 lg:col-span-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-2xl text-xl font-bold ${avatarClass(doctor.name)}`}>
              {initials(doctor.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{doctor.name}</h1>
                {doctor.verified && doctor.status === 'active' ? <BadgeCheck className="text-sky-600" size={20} aria-label="Verificado" /> : null}
                <Badge tone={doctor.status === 'active' ? 'emerald' : doctor.status === 'pending' ? 'sky' : 'slate'}>
                  {doctor.status === 'active' && doctor.verified ? 'Verificado' : statusLabel(doctor.status)}
                </Badge>
              </div>
              <p className="mt-1 text-lg font-medium text-sky-700">{doctor.specialty}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Award size={16} className="text-sky-600" /> CMP: <strong className="text-slate-800">{doctor.cmp}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase size={16} className="text-sky-600" /> <strong className="text-slate-800">{doctor.experienceYears ?? 8} años</strong> de experiencia
                </span>
              </div>
              <div className="mt-3">
                <StarRating value={doctor.rating} count={doctor.reviewCount} />
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Biografía Profesional</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{doctor.bio}</p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Formación Académica</h2>
            <div className="mt-2 flex items-start gap-2.5 text-sm text-slate-700">
              <GraduationCap size={18} className="mt-0.5 shrink-0 text-sky-600" />
              <div>
                <p className="font-semibold text-slate-900">{doctor.education || 'Universidad Nacional Mayor de San Marcos (UNMSM)'}</p>
                <p className="text-xs text-slate-500">Título profesional y especialización en medicina humana</p>
              </div>
            </div>
          </div>

          <dl className="mt-6 border-t border-slate-100 pt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-2.5 text-slate-600">
              <MapPin size={18} className="mt-0.5 shrink-0 text-sky-600" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Consultorio / Clínica</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{doctor.clinic}</dd>
                <dd className="text-slate-600 mt-0.5">{doctor.address} ({doctor.city})</dd>
                <a className="mt-1.5 inline-block font-semibold text-sky-700 hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(doctor.address)}`}>
                  Ver en el mapa &rarr;
                </a>
              </div>
            </div>
            <div className="space-y-3 text-slate-600">
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Contacto</dt>
                <dd className="mt-0.5 inline-flex items-center gap-2 font-medium text-slate-900"><Phone size={16} className="text-sky-600" /> {doctor.phone || 'Sin teléfono'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">Modalidad de atención</dt>
                <dd className="flex flex-wrap gap-2">
                  {doctor.modalities.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 border border-sky-100">
                      {item === 'teleconsulta' ? <Video size={13} /> : null}
                      {modalityLabel(item)}
                    </span>
                  ))}
                </dd>
              </div>
            </div>
          </dl>
        </section>


      </div>

      <aside className="order-1 lg:order-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <p className="text-sm text-slate-500">Precio por cita</p>
          <p className="text-3xl font-extrabold text-slate-900">{money(doctor.price)}</p>
          {bookable ? (
            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Modalidad</p>
                <div className="grid grid-cols-2 gap-2">
                  {doctor.modalities.map((item) => (
                    <button key={item} type="button" onClick={() => setModality(item)} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${modality === item ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600'}`}>
                      {modalityLabel(item)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Día</span>
                <select
                  value={date}
                  onChange={(event) => { setDate(event.target.value); setTime('') }}
                  className={inputClass}
                >
                  <option value="">Elige un día</option>
                  {openDays.map((day) => (
                    <option key={day.date} value={day.date}>{formatFullDate(day.date)}</option>
                  ))}
                </select>
              </label>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Hora</p>
                {date ? (
                  <div className="grid grid-cols-3 gap-2">
                    {times.map((slot) => (
                      <button key={slot.time} type="button" onClick={() => setTime(slot.time)} className={`rounded-xl border px-2 py-2 text-sm font-semibold ${time === slot.time ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-700'}`}>
                        {slot.time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Selecciona un día para ver los horarios libres.</p>
                )}
              </div>
              <button type="button" disabled={saving} onClick={confirmBooking} className={`${btnPrimary} w-full`}>
                {saving ? 'Reservando...' : 'Confirmar reserva'}
              </button>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-600">
              Este perfil todavía no acepta reservas públicas.
            </p>
          )}
        </div>
      </aside>

      {askAuth ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Inicia sesión para reservar</h2>
            <p className="mt-2 text-sm text-slate-600">Necesitas una cuenta de paciente para confirmar esta cita.</p>
            <div className="mt-5 flex flex-col gap-2">
              <Link to={`/auth?modo=login&rol=patient&redirect=${redirect}`} className={btnPrimary}>Iniciar sesión</Link>
              <Link to={`/auth?modo=registro&rol=patient&redirect=${redirect}`} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Crear cuenta de paciente</Link>
              <button type="button" onClick={() => setAskAuth(false)} className="py-2 text-sm font-semibold text-slate-500">Ahora no</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
