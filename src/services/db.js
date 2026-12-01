import initialDb from '../data/initialDb.json'

const DB_KEY = 'nuba_db'
const SESSION_KEY = 'nuba_session'

export function delay(ms = 360) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function createId() {
  return crypto.randomUUID()
}

export function todayIso(base = new Date()) {
  const date = new Date(base)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function addDays(base, amount) {
  const next = new Date(base)
  next.setDate(next.getDate() + amount)
  return todayIso(next)
}

function recomputeRatings(db) {
  for (const doctor of db.doctors) {
    const reviews = db.reviews.filter((review) => review.doctorId === doctor.id)
    doctor.reviewCount = reviews.length
    doctor.rating = reviews.length
      ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
      : 0
  }
}

function freshen(db) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const unique = [...new Set(db.doctors.flatMap((doctor) => doctor.schedule.map((day) => day.date)))].sort()
  const map = new Map(unique.map((oldDate, index) => [oldDate, addDays(today, index + 1)]))

  for (const doctor of db.doctors) {
    doctor.schedule = doctor.schedule.map((day) => ({
      ...day,
      date: map.get(day.date) ?? day.date,
    }))
  }

  for (const appointment of db.appointments) {
    if (map.has(appointment.date)) appointment.date = map.get(appointment.date)
  }

  recomputeRatings(db)
  return db
}

export function buildEmptySchedule() {
  const times = ['09:00', '10:00', '11:30', '15:00', '16:30', '18:00']
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Array.from({ length: 5 }, (_, index) => ({
    date: addDays(today, index + 1),
    slots: times.map((time) => ({ time, available: true, booked: false })),
  }))
}

export function getDb() {
  const raw = localStorage.getItem(DB_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed?.version === initialDb.version && Array.isArray(parsed.users) && Array.isArray(parsed.doctors)) {
        return parsed
      }
    } catch {
      // La semilla vuelve a cargarse si el almacenamiento está dañado.
    }
  }

  const seeded = freshen(structuredClone(initialDb))
  localStorage.setItem(DB_KEY, JSON.stringify(seeded))
  return seeded
}

export function resetDb() {
  localStorage.removeItem(DB_KEY)
  const seeded = freshen(structuredClone(initialDb))
  localStorage.setItem(DB_KEY, JSON.stringify(seeded))
  return seeded
}

export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export function readSessionId() {
  return localStorage.getItem(SESSION_KEY)
}

export function writeSessionId(userId) {
  localStorage.setItem(SESSION_KEY, userId)
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}
