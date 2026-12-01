import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Baby, Brain, HeartPulse, MapPin, Search, Smile, Sparkles, Stethoscope } from 'lucide-react'
import DoctorCard from '../components/DoctorCard.jsx'
import { CITIES, SPECIALTIES } from '../constants.js'
import { getDoctors } from '../services/doctorService.js'
import { btnPrimary, inputClass } from '../utils/ui.js'
import { usePageTitle } from '../utils/usePageTitle.js'

const specialtyIcons = {
  Cardiología: HeartPulse,
  Dermatología: Sparkles,
  Pediatría: Baby,
  'Medicina General': Stethoscope,
  Psicología: Brain,
  Odontología: Smile,
}

const specialtyText = {
  Cardiología: 'Corazón y presión arterial',
  Dermatología: 'Piel, cabello y uñas',
  Pediatría: 'Salud infantil',
  'Medicina General': 'Control y diagnóstico inicial',
  Psicología: 'Salud emocional',
  Odontología: 'Salud bucal',
}

export default function Home() {
  usePageTitle('Inicio')
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getDoctors()
      .then((data) => {
        if (active) setDoctors(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function onSearch(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (city) params.set('ciudad', city)
    navigate(`/buscar?${params.toString()}`)
  }

  return (
    <div>
      <section className="border-b border-slate-200 bg-gradient-to-br from-sky-50 via-white to-emerald-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <p className="text-sm font-semibold text-sky-700">Salud en Puno, Lima y Arequipa</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Agenda tu cita médica en minutos
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
            Encuentra especialistas verificados, elige un horario libre y confirma tu consulta presencial o por teleconsulta.
          </p>

          <form onSubmit={onSearch} className="mt-8 grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/60 md:grid-cols-[1fr_190px_auto]">
            <label className="relative block">
              <span className="sr-only">Especialidad o nombre</span>
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Especialidad, médico o clínica"
                className={`${inputClass} pl-9`}
              />
            </label>
            <label>
              <span className="sr-only">Ciudad</span>
              <select value={city} onChange={(event) => setCity(event.target.value)} className={inputClass}>
                <option value="">Todas las ciudades</option>
                {CITIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={btnPrimary}>Buscar</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-slate-900">Especialidades</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIALTIES.map((name) => {
            const Icon = specialtyIcons[name]
            return (
              <Link
                key={name}
                to={`/buscar?especialidad=${encodeURIComponent(name)}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-sky-200 hover:shadow-sm"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-700">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block font-semibold text-slate-900">{name}</span>
                  <span className="block text-sm text-slate-500">{specialtyText[name]}</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">Médicos mejor valorados</h2>
          <Link to="/buscar" className="text-sm font-semibold text-sky-700 hover:text-sky-800">Ver todos</Link>
        </div>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {doctors.slice(0, 4).map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-3">
          {[
            ['1', 'Busca', 'Filtra por especialidad, ciudad, modalidad y precio.'],
            ['2', 'Elige un horario', 'Mira los cupos libres de los próximos días.'],
            ['3', 'Confirma', 'Reserva presencial o teleconsulta y sigue tu cita.'],
          ].map(([step, title, text]) => (
            <div key={step}>
              <p className="text-sm font-bold text-sky-700">Paso {step}</p>
              <h3 className="mt-1 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-4 pb-12 text-sm text-slate-600">
          {CITIES.map((item) => (
            <Link key={item} to={`/buscar?ciudad=${encodeURIComponent(item)}`} className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 hover:border-sky-200">
              <MapPin size={14} className="text-sky-600" /> {item}
              <span className="text-slate-400">· {doctors.filter((doctor) => doctor.city === item).length}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
