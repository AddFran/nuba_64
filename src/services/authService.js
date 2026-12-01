import { buildEmptySchedule, clearSession, createId, delay, getDb, readSessionId, saveDb, writeSessionId } from './db.js'

function toSessionUser(db, user) {
  const doctor = user.doctorId ? db.doctors.find((item) => item.id === user.doctorId) : null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? '',
    city: user.city ?? '',
    doctorId: user.doctorId ?? null,
    doctorStatus: doctor?.status ?? null,
  }
}

function requireText(value, message) {
  if (!String(value ?? '').trim()) throw new Error(message)
}

export async function login(email, password) {
  await delay()
  // TODO: Reemplazar con supabase.auth.signInWithPassword({ email, password })
  const db = getDb()
  const user = db.users.find(
    (item) => item.email.toLowerCase() === String(email).trim().toLowerCase() && item.password === password,
  )
  if (!user) throw new Error('Correo o contraseña incorrectos')
  writeSessionId(user.id)
  return toSessionUser(db, user)
}

export async function register(payload) {
  await delay()
  // TODO: Reemplazar con supabase.auth.signUp() y supabase.from('users').insert(...)
  const db = getDb()
  const email = String(payload.email ?? '').trim().toLowerCase()
  const name = String(payload.name ?? '').trim()
  const password = String(payload.password ?? '')
  const role = payload.role

  requireText(name, 'Ingresa tu nombre')
  if (!email.includes('@') || !email.includes('.')) throw new Error('Ingresa un correo válido')
  if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres')
  if (!['patient', 'doctor', 'admin'].includes(role)) throw new Error('Selecciona un rol')
  if (db.users.some((item) => item.email.toLowerCase() === email)) {
    throw new Error('Este correo ya está registrado')
  }

  const user = {
    id: createId(),
    name,
    email,
    password,
    role,
    phone: String(payload.phone ?? '').trim(),
    city: String(payload.city ?? '').trim(),
    doctorId: null,
  }

  if (role === 'doctor') {
    const specialty = String(payload.specialty ?? '').trim()
    const city = String(payload.city ?? '').trim()
    const clinic = String(payload.clinic ?? '').trim()
    const address = String(payload.address ?? '').trim()
    const cmp = String(payload.cmp ?? '').trim().toUpperCase()
    const price = Number(payload.price)
    const modalities = Array.isArray(payload.modalities) ? payload.modalities.filter(Boolean) : []

    requireText(specialty, 'Selecciona una especialidad')
    requireText(city, 'Selecciona una ciudad')
    requireText(clinic, 'Ingresa el nombre del consultorio')
    requireText(address, 'Ingresa la dirección del consultorio')
    if (!/^[A-Z0-9-]{4,16}$/.test(cmp)) throw new Error('Ingresa un número de colegiatura válido')
    if (!Number.isFinite(price) || price <= 0) throw new Error('Ingresa un precio válido en soles')
    if (modalities.length === 0) throw new Error('Elige al menos una modalidad de atención')
    if (db.doctors.some((item) => String(item.cmp).toUpperCase() === cmp)) {
      throw new Error('Esa colegiatura ya está registrada')
    }

    const doctorId = createId()
    user.doctorId = doctorId
    user.city = city
    db.doctors.push({
      id: doctorId,
      userId: user.id,
      name,
      specialty,
      city,
      price,
      cmp,
      clinic,
      address,
      bio: String(payload.bio ?? '').trim() || 'Profesional de la salud registrado en NUBA.',
      phone: user.phone,
      modalities,
      rating: 0,
      reviewCount: 0,
      verified: false,
      status: 'pending',
      schedule: buildEmptySchedule(),
    })
  }

  db.users.push(user)
  saveDb(db)
  writeSessionId(user.id)
  return toSessionUser(db, user)
}

export async function logout() {
  await delay(160)
  // TODO: Reemplazar con supabase.auth.signOut()
  clearSession()
}

export async function getCurrentUser() {
  await delay(120)
  // TODO: Reemplazar con supabase.auth.getUser()
  const id = readSessionId()
  if (!id) return null
  const db = getDb()
  const user = db.users.find((item) => item.id === id)
  if (!user) {
    clearSession()
    return null
  }
  return toSessionUser(db, user)
}

export async function getAllUsers() {
  await delay()
  // TODO: Reemplazar con supabase.from('users').select('id,name,email,role,city,phone,doctorId')
  const db = getDb()
  return db.users.map((user) => toSessionUser(db, user))
}
