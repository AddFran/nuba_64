import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DoctorCard from '../components/DoctorCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Spinner from '../components/Spinner.jsx'
import { CITIES, MODALITIES, SPECIALTIES } from '../constants.js'
import { getDoctors } from '../services/doctorService.js'
import { inputClass, labelClass } from '../utils/ui.js'
import { usePageTitle } from '../utils/usePageTitle.js'

export default function Search() {
  usePageTitle('Buscar médicos')
  const [params, setParams] = useSearchParams()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [city, setCity] = useState(params.get('ciudad') ?? '')
  const [specialty, setSpecialty] = useState(params.get('especialidad') ?? '')
  const [modality, setModality] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    setQuery(params.get('q') ?? '')
    setCity(params.get('ciudad') ?? '')
    setSpecialty(params.get('especialidad') ?? '')
  }, [params])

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

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    return doctors.filter((doctor) => {
      const haystack = `${doctor.name} ${doctor.specialty} ${doctor.clinic}`.toLowerCase()
      if (text && !haystack.includes(text)) return false
      if (city && doctor.city !== city) return false
      if (specialty && doctor.specialty !== specialty) return false
      if (modality && !doctor.modalities.includes(modality)) return false
      if (minPrice !== '' && doctor.price < Number(minPrice)) return false
      if (maxPrice !== '' && doctor.price > Number(maxPrice)) return false
      return true
    })
  }, [doctors, query, city, specialty, modality, minPrice, maxPrice])

  function clearFilters() {
    setQuery('')
    setCity('')
    setSpecialty('')
    setModality('')
    setMinPrice('')
    setMaxPrice('')
    setParams({}, { replace: true })
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-bold text-slate-900">Filtros</h1>
          <button type="button" onClick={clearFilters} className="text-sm font-semibold text-sky-700">Limpiar</button>
        </div>
        <div className="space-y-4">
          <label className="block">
            <span className={labelClass}>Nombre o clínica</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} className={inputClass} placeholder="Ej. Quispe o CardioSalud" />
          </label>
          <label className="block">
            <span className={labelClass}>Especialidad</span>
            <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={inputClass}>
              <option value="">Todas</option>
              {SPECIALTIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Ciudad</span>
            <select value={city} onChange={(event) => setCity(event.target.value)} className={inputClass}>
              <option value="">Todas</option>
              {CITIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Modalidad</span>
            <select value={modality} onChange={(event) => setModality(event.target.value)} className={inputClass}>
              <option value="">Todas</option>
              {MODALITIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className={labelClass}>Mín. S/</span>
              <input type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className={inputClass} placeholder="50" />
            </label>
            <label className="block">
              <span className={labelClass}>Máx. S/</span>
              <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className={inputClass} placeholder="200" />
            </label>
          </div>
        </div>
      </aside>

      <section>
        <p className="text-sm text-slate-500">{loading ? 'Buscando especialistas...' : `${filtered.length} especialistas · ordenados por valoración`}</p>
        {loading ? <Spinner /> : null}
        {!loading && filtered.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No encontramos especialistas" text="Prueba con otra ciudad, especialidad o un rango de precio más amplio." />
          </div>
        ) : null}
        <div className="mt-4 grid gap-4">
          {filtered.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
        </div>
      </section>
    </div>
  )
}
