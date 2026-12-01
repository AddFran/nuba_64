import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import Badge from '../../components/Badge.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { cancelAppointment, getAppointmentsByPatient, reviewAppointment } from '../../services/appointmentService.js'
import { dayLabel, modalityLabel, money, statusLabel, toneForStatus } from '../../utils/format.js'
import { btnDanger, btnPrimary, inputClass } from '../../utils/ui.js'
import { usePageTitle } from '../../utils/usePageTitle.js'

const tabs = [
  { id: 'upcoming', label: 'Próximas' },
  { id: 'past', label: 'Historial' },
  { id: 'cancelled', label: 'Canceladas' },
]

export default function Appointments() {
  usePageTitle('Mis citas')
  const { user } = useAuth()
  const { push } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('upcoming')
  const [confirmId, setConfirmId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [reviewingId, setReviewingId] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    let active = true
    getAppointmentsByPatient(user.id)
      .then((data) => {
        if (active) setItems(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user.id])

  const visible = items
    .filter((item) => {
      if (tab === 'upcoming') return item.status === 'scheduled'
      if (tab === 'past') return item.status === 'completed'
      return item.status === 'cancelled'
    })
    .sort((a, b) => {
      const left = `${a.date}T${a.time}`
      const right = `${b.date}T${b.time}`
      return tab === 'upcoming' ? left.localeCompare(right) : right.localeCompare(left)
    })

  async function onCancel(id) {
    setBusyId(id)
    try {
      const updated = await cancelAppointment(id, user.id)
      setItems((current) => current.map((item) => (item.id === id ? updated : item)))
      setConfirmId(null)
      push('Cita cancelada', 'success')
    } catch (error) {
      push(error.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function onReview(event, id) {
    event.preventDefault()
    setBusyId(id)
    try {
      await reviewAppointment(id, user.id, { rating, comment })
      setItems((current) => current.map((item) => (item.id === id ? { ...item, reviewed: true } : item)))
      setReviewingId(null)
      setComment('')
      setRating(5)
      push('Reseña publicada', 'success')
    } catch (error) {
      push(error.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Mis citas</h1>
      <p className="mt-1 text-sm text-slate-500">Consulta, cancela o deja una reseña cuando la cita ya fue atendida.</p>
      <div className="mt-5 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === item.id ? 'bg-sky-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
            {item.label}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : null}
      {!loading && visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No hay citas en esta lista"
            text="Cuando reserves un horario aparecerá aquí."
            action={<Link to="/buscar" className={btnPrimary}>Buscar médicos</Link>}
          />
        </div>
      ) : null}

      <ul className="mt-4 space-y-3">
        {visible.map((item) => (
          <li key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link to={`/doctor/${item.doctorId}`} className="font-semibold text-slate-900 hover:text-sky-700">{item.doctorName}</Link>
                <p className="text-sm text-sky-700">{item.specialty}</p>
                <p className="mt-1 text-sm text-slate-600">{dayLabel(item.date)} · {item.time} · {modalityLabel(item.modality)}</p>
                <p className="text-sm text-slate-500">{item.clinic} · {item.city} · {money(item.price)}</p>
              </div>
              <Badge tone={toneForStatus(item.status)}>{statusLabel(item.status)}</Badge>
            </div>

            {item.status === 'scheduled' ? (
              <div className="mt-3">
                {confirmId === item.id ? (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busyId === item.id} onClick={() => onCancel(item.id)} className={btnDanger}>
                      {busyId === item.id ? 'Cancelando...' : 'Confirmar cancelación'}
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="text-sm font-semibold text-slate-500">Volver</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmId(item.id)} className="text-sm font-semibold text-rose-700">Cancelar cita</button>
                )}
              </div>
            ) : null}

            {item.status === 'completed' && !item.reviewed ? (
              <div className="mt-3">
                {reviewingId === item.id ? (
                  <form onSubmit={(event) => onReview(event, item.id)} className="space-y-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button key={score} type="button" aria-label={`${score} estrellas`} onClick={() => setRating(score)}>
                          <Star size={18} className={score <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                        </button>
                      ))}
                    </div>
                    <textarea required minLength={8} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} className={inputClass} rows={3} placeholder="¿Cómo fue la atención?" />
                    <button type="submit" disabled={busyId === item.id} className={btnPrimary}>{busyId === item.id ? 'Publicando...' : 'Publicar reseña'}</button>
                  </form>
                ) : (
                  <button type="button" onClick={() => { setReviewingId(item.id); setRating(5); setComment('') }} className="text-sm font-semibold text-sky-700">
                    Dejar reseña
                  </button>
                )}
              </div>
            ) : null}
            {item.reviewed ? <p className="mt-3 text-xs font-medium text-emerald-700">Reseña enviada</p> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
