import { Link } from 'react-router-dom'
import { BadgeCheck, MapPin, Video } from 'lucide-react'
import StarRating from './StarRating.jsx'
import { avatarClass, dayLabel, initials, modalityLabel, money } from '../utils/format.js'
import { nextSlots } from '../utils/schedule.js'

export default function DoctorCard({ doctor }) {
  const slots = nextSlots(doctor, 3)
  return (
    <Link
      to={`/doctor/${doctor.id}`}
      className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-200 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-bold ${avatarClass(doctor.name)}`}>
          {initials(doctor.name)}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-semibold text-slate-900">{doctor.name}</h3>
            {doctor.verified ? <BadgeCheck size={16} className="shrink-0 text-sky-600" aria-label="Verificado" /> : null}
          </div>
          <p className="text-sm text-sky-700">{doctor.specialty}</p>
          <p className="truncate text-sm text-slate-500">{doctor.clinic}</p>
        </div>
      </div>

      <StarRating value={doctor.rating} count={doctor.reviewCount} />

      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1">
          <MapPin size={13} /> {doctor.city}
        </span>
        {doctor.modalities.map((modality) => (
          <span key={modality} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5">
            {modality === 'teleconsulta' ? <Video size={12} /> : null}
            {modalityLabel(modality)}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <p className="text-xs text-slate-500">Próximos horarios</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {slots.length > 0 ? (
              slots.map((slot) => (
                <span key={`${slot.date}-${slot.time}`} className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                  {dayLabel(slot.date)} · {slot.time}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">Sin cupos en los próximos días</span>
            )}
          </div>
        </div>
        <p className="shrink-0 text-sm font-bold text-slate-900">{money(doctor.price)}</p>
      </div>
    </Link>
  )
}
