import { createId, delay, getDb, saveDb, todayIso } from './db.js'

function clone(value) {
  return structuredClone(value)
}

function hydrate(db, appointment) {
  const patient = db.users.find((item) => item.id === appointment.patientId)
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId)
  return {
    id: appointment.id,
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    date: appointment.date,
    time: appointment.time,
    modality: appointment.modality,
    status: appointment.status,
    price: appointment.price,
    createdAt: appointment.createdAt,
    reviewed: appointment.reviewed,
    patientName: patient?.name ?? 'Paciente',
    patientPhone: patient?.phone ?? '',
    doctorName: doctor?.name ?? 'Profesional',
    specialty: doctor?.specialty ?? '',
    clinic: doctor?.clinic ?? '',
    city: doctor?.city ?? '',
  }
}

function byDateTime(a, b) {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
}

export async function getAppointmentsByPatient(patientId) {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').select('*').eq('patientId', patientId)
  const db = getDb()
  return db.appointments
    .filter((item) => item.patientId === patientId)
    .sort((a, b) => byDateTime(b, a))
    .map((item) => hydrate(db, item))
}

export async function getAppointmentsByDoctor(doctorId) {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').select('*').eq('doctorId', doctorId)
  const db = getDb()
  return db.appointments
    .filter((item) => item.doctorId === doctorId)
    .sort(byDateTime)
    .map((item) => hydrate(db, item))
}

export async function getAllAppointments() {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').select('*')
  const db = getDb()
  return db.appointments
    .slice()
    .sort((a, b) => byDateTime(b, a))
    .map((item) => hydrate(db, item))
}

export async function createAppointment({ patientId, doctorId, date, time, modality }) {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').insert(...)
  const db = getDb()
  const patient = db.users.find((item) => item.id === patientId && item.role === 'patient')
  const doctor = db.doctors.find((item) => item.id === doctorId)
  if (!patient) throw new Error('Solo un paciente puede reservar una cita')
  if (!doctor || !doctor.verified || doctor.status !== 'active') {
    throw new Error('Este profesional no está disponible para reservas')
  }
  if (!doctor.modalities.includes(modality)) throw new Error('Esa modalidad no está disponible')
  if (!date || date < todayIso()) throw new Error('Elige una fecha válida')

  const day = doctor.schedule.find((item) => item.date === date)
  const slot = day?.slots.find((item) => item.time === time)
  if (!slot || !slot.available || slot.booked) throw new Error('El horario ya no está disponible')

  const taken = db.appointments.some(
    (item) =>
      item.status === 'scheduled' &&
      ((item.doctorId === doctorId && item.date === date && item.time === time) ||
        (item.patientId === patientId && item.date === date && item.time === time)),
  )
  if (taken) throw new Error('Ese horario ya está ocupado')

  const appointment = {
    id: createId(),
    patientId,
    doctorId,
    date,
    time,
    modality,
    status: 'scheduled',
    price: doctor.price,
    createdAt: new Date().toISOString(),
    reviewed: false,
  }
  slot.available = false
  slot.booked = true
  db.appointments.push(appointment)
  saveDb(db)
  return hydrate(db, appointment)
}

export async function cancelAppointment(appointmentId, patientId) {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').update({ status: 'cancelled' }).eq('id', appointmentId)
  const db = getDb()
  const appointment = db.appointments.find((item) => item.id === appointmentId)
  if (!appointment) throw new Error('Cita no encontrada')
  if (appointment.patientId !== patientId) throw new Error('No puedes cancelar esta cita')
  if (appointment.status !== 'scheduled') throw new Error('Solo puedes cancelar citas agendadas')

  appointment.status = 'cancelled'
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId)
  const day = doctor?.schedule.find((item) => item.date === appointment.date)
  const slot = day?.slots.find((item) => item.time === appointment.time)
  const stillBooked = db.appointments.some(
    (item) =>
      item.id !== appointment.id &&
      item.doctorId === appointment.doctorId &&
      item.date === appointment.date &&
      item.time === appointment.time &&
      item.status === 'scheduled',
  )
  if (slot && !stillBooked) {
    slot.available = true
    slot.booked = false
  }
  saveDb(db)
  return hydrate(db, appointment)
}

export async function completeAppointment(appointmentId, userId) {
  await delay()
  // TODO: Reemplazar con supabase.from('appointments').update({ status: 'completed' }).eq('id', appointmentId)
  const db = getDb()
  const appointment = db.appointments.find((item) => item.id === appointmentId)
  if (!appointment) throw new Error('Cita no encontrada')
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId)
  if (!doctor || doctor.userId !== userId) throw new Error('No puedes actualizar esta cita')
  if (appointment.status !== 'scheduled') throw new Error('La cita no está pendiente')
  appointment.status = 'completed'
  saveDb(db)
  return hydrate(db, appointment)
}

export async function reviewAppointment(appointmentId, patientId, { rating, comment }) {
  await delay()
  // TODO: Reemplazar con supabase.from('reviews').insert(...) y supabase.from('doctors').update(...)
  const db = getDb()
  const appointment = db.appointments.find((item) => item.id === appointmentId)
  if (!appointment) throw new Error('Cita no encontrada')
  if (appointment.patientId !== patientId) throw new Error('No puedes reseñar esta cita')
  if (appointment.status !== 'completed') throw new Error('Solo puedes reseñar una cita atendida')
  if (appointment.reviewed) throw new Error('Esta cita ya tiene una reseña')

  const score = Number(rating)
  const text = String(comment ?? '').trim()
  if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error('Elige una calificación de 1 a 5')
  if (text.length < 8) throw new Error('Cuéntanos un poco más en tu comentario')

  const patient = db.users.find((item) => item.id === patientId)
  const review = {
    id: createId(),
    doctorId: appointment.doctorId,
    patientId,
    patientName: patient?.name ?? 'Paciente',
    appointmentId,
    rating: score,
    comment: text,
    date: todayIso(),
  }
  db.reviews.push(review)
  appointment.reviewed = true

  const doctor = db.doctors.find((item) => item.id === appointment.doctorId)
  if (doctor) {
    const related = db.reviews.filter((item) => item.doctorId === doctor.id)
    doctor.reviewCount = related.length
    doctor.rating = Math.round((related.reduce((sum, item) => sum + item.rating, 0) / related.length) * 10) / 10
  }

  saveDb(db)
  return clone(review)
}
