import { delay, getDb, saveDb } from './db.js'

function clone(value) {
  return structuredClone(value)
}

export async function getDoctors(filters = {}) {
  await delay()
  // TODO: Reemplazar con supabase.from('doctors').select('*')
  const db = getDb()
  let doctors = db.doctors.slice()

  if (!filters.includeAll) {
    doctors = doctors.filter((doctor) => doctor.verified && doctor.status === 'active')
  }
  if (filters.specialty) {
    doctors = doctors.filter((doctor) => doctor.specialty === filters.specialty)
  }
  if (filters.city) {
    doctors = doctors.filter((doctor) => doctor.city === filters.city)
  }
  if (filters.modality) {
    doctors = doctors.filter((doctor) => doctor.modalities.includes(filters.modality))
  }
  if (filters.query) {
    const query = String(filters.query).trim().toLowerCase()
    doctors = doctors.filter((doctor) =>
      `${doctor.name} ${doctor.specialty} ${doctor.clinic}`.toLowerCase().includes(query),
    )
  }
  if (filters.minPrice !== undefined && filters.minPrice !== '' && filters.minPrice !== null) {
    doctors = doctors.filter((doctor) => doctor.price >= Number(filters.minPrice))
  }
  if (filters.maxPrice !== undefined && filters.maxPrice !== '' && filters.maxPrice !== null) {
    doctors = doctors.filter((doctor) => doctor.price <= Number(filters.maxPrice))
  }

  doctors.sort(
    (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name, 'es'),
  )
  return clone(doctors)
}

export async function getDoctorById(id) {
  await delay()
  // TODO: Reemplazar con supabase.from('doctors').select('*').eq('id', id).single()
  const db = getDb()
  const doctor = db.doctors.find((item) => item.id === id)
  if (!doctor) return null
  const reviews = db.reviews
    .filter((review) => review.doctorId === id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
  return clone({
    ...doctor,
    education: doctor.education || 'Universidad Nacional Mayor de San Marcos (UNMSM)',
    experienceYears: doctor.experienceYears ?? 8,
    reviews,
  })
}

export async function updateDoctorSchedule(doctorId, schedule) {
  await delay()
  // TODO: Reemplazar con supabase.from('doctors').update({ schedule }).eq('id', doctorId)
  const db = getDb()
  const doctor = db.doctors.find((item) => item.id === doctorId)
  if (!doctor) throw new Error('Profesional no encontrado')

  const appointments = db.appointments.filter(
    (item) => item.doctorId === doctorId && item.status === 'scheduled',
  )

  doctor.schedule = (schedule ?? [])
    .map((day) => ({
      date: day.date,
      slots: (day.slots ?? [])
        .filter((slot) => slot.time)
        .map((slot) => {
          const time = String(slot.time).slice(0, 5)
          const booked = appointments.some((item) => item.date === day.date && item.time === time)
          if (booked) return { time, available: false, booked: true }
          if (slot.booked) return { time, available: true, booked: false }
          return { time, available: Boolean(slot.available), booked: false }
        })
        .sort((a, b) => a.time.localeCompare(b.time)),
    }))
    .filter((day) => day.date && day.slots.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date))

  saveDb(db)
  return clone(doctor)
}

export async function verifyDoctor(doctorId, action) {
  await delay()
  // TODO: Reemplazar con supabase.from('doctors').update({ status, verified }).eq('id', doctorId)
  const db = getDb()
  const doctor = db.doctors.find((item) => item.id === doctorId)
  if (!doctor) throw new Error('Profesional no encontrado')

  if (action === 'approve' || action === 'reactivate') {
    doctor.verified = true
    doctor.status = 'active'
  } else if (action === 'suspend') {
    doctor.status = 'suspended'
  } else {
    throw new Error('Acción no válida')
  }

  saveDb(db)
  return clone(doctor)
}
