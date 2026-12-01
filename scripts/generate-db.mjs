import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const TIMES = ['09:00', '10:00', '11:30', '15:00', '16:30', '18:00']
const DATES = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']
const PASSWORD = 'demo123'

const doctorDefs = [
  {
    education: 'Universidad Nacional Mayor de San Marcos (UNMSM)',
    experienceYears: 12,
    id: 'd1',
    userId: 'u-d1',
    name: 'Dra. Valeria Quispe Mamani',
    email: 'valeria.quispe@nuba.pe',
    phone: '999100101',
    specialty: 'Cardiología',
    city: 'Lima',
    price: 180,
    cmp: '45821',
    clinic: 'CardioSalud Jesús María',
    address: 'Av. Salaverry 1234, Jesús María, Lima',
    bio: 'Cardióloga clínica enfocada en hipertensión y prevención. Revisa electrocardiogramas en consulta y hace seguimiento presencial o por teleconsulta.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd2',
    userId: 'u-d2',
    name: 'Dr. Andrés Huamán Rojas',
    email: 'andres.huaman@nuba.pe',
    phone: '959200202',
    specialty: 'Cardiología',
    city: 'Arequipa',
    price: 160,
    cmp: '51290',
    clinic: 'Clínica Arequipa',
    address: 'Av. Bolognesi 305, Cercado, Arequipa',
    bio: 'Atiende control cardiovascular de adultos en Arequipa. Explica resultados de holter y perfil lipídico en un lenguaje claro.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd3',
    userId: 'u-d3',
    name: 'Dra. Camila Flores Delgado',
    email: 'camila.flores@nuba.pe',
    phone: '987300303',
    specialty: 'Dermatología',
    city: 'Lima',
    price: 140,
    cmp: '62314',
    clinic: 'Instituto de la Piel Miraflores',
    address: 'Calle Schell 450, Miraflores, Lima',
    bio: 'Dermatóloga de adultos y adolescentes. Trabaja acné, dermatitis y control de lunares con planes que se pueden seguir en casa.',
    modalities: ['presencial'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd4',
    userId: 'u-d4',
    name: 'Dr. José Luis Ccama',
    email: 'jose.ccama@nuba.pe',
    phone: '951400404',
    specialty: 'Dermatología',
    city: 'Puno',
    price: 90,
    cmp: '70112',
    clinic: 'Centro Derma Titicaca',
    address: 'Jr. Lima 348, Puno',
    bio: 'Dermatólogo en el centro de Puno. Atiende alergias de piel por el clima de altura y ofrece teleconsulta de seguimiento.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd5',
    userId: 'u-d5',
    name: 'Dra. Lucía Apaza Condori',
    email: 'lucia.apaza@nuba.pe',
    phone: '951500505',
    specialty: 'Pediatría',
    city: 'Puno',
    price: 80,
    cmp: '33870',
    clinic: 'Clínica Puno Salud',
    address: 'Av. El Sol 712, Puno',
    bio: 'Pediatra de control de niño sano, fiebre e infecciones respiratorias. Las familias pueden atenderse en consultorio o por videollamada.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd6',
    userId: 'u-d6',
    name: 'Dr. Mateo Ríos Vargas',
    email: 'mateo.rios@nuba.pe',
    phone: '998600606',
    specialty: 'Pediatría',
    city: 'Lima',
    price: 150,
    cmp: '44765',
    clinic: 'Clínica San Borja',
    address: 'Av. Javier Prado Este 1420, San Borja, Lima',
    bio: 'Pediatra en San Borja. Hace controles de crecimiento y orientación a madres y padres primerizos, con cita presencial.',
    modalities: ['presencial'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd7',
    userId: 'u-d7',
    name: 'Dra. Elena Chávez Paredes',
    email: 'elena.chavez@nuba.pe',
    phone: '959700707',
    specialty: 'Medicina General',
    city: 'Arequipa',
    price: 70,
    cmp: '29041',
    clinic: 'Consultorio Yanahuara',
    address: 'Calle Misti 218, Yanahuara, Arequipa',
    bio: 'Médico general para controles, recetas y órdenes de examen. Deriva a especialidad cuando el caso lo necesita.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd8',
    userId: 'u-d8',
    name: 'Dr. Ricardo Mendoza Silva',
    email: 'ricardo.mendoza@nuba.pe',
    phone: '951800808',
    specialty: 'Medicina General',
    city: 'Puno',
    price: 60,
    cmp: '18553',
    clinic: 'Policlínico Laykakota',
    address: 'Jr. Deustua 155, Puno',
    bio: 'Médico general en Puno. Su perfil está suspendido mientras el equipo de NUBA revisa la documentación del consultorio.',
    modalities: ['presencial'],
    status: 'suspended',
    verified: true,
  },
  {
    id: 'd9',
    userId: 'u-d9',
    name: 'Dra. Sofía Beltrán Núñez',
    email: 'sofia.beltran@nuba.pe',
    phone: '987900909',
    specialty: 'Psicología',
    city: 'Lima',
    price: 120,
    cmp: 'CPSP-18440',
    clinic: 'Centro Mente Clara',
    address: 'Av. Conquistadores 580, San Isidro, Lima',
    bio: 'Psicóloga clínica. Acompaña ansiedad, estrés laboral y procesos de adaptación, en consultorio o por teleconsulta.',
    modalities: ['presencial', 'teleconsulta'],
    status: 'active',
    verified: true,
  },
  {
    id: 'd10',
    userId: 'u-d10',
    name: 'Dr. Hugo Ticona Alejo',
    email: 'hugo.ticona@nuba.pe',
    phone: '959101010',
    specialty: 'Odontología',
    city: 'Arequipa',
    price: 100,
    cmp: 'COP-22817',
    clinic: 'Sonrisa Cayma',
    address: 'Av. Ejército 910, Cayma, Arequipa',
    bio: 'Odontólogo general recién registrado en NUBA. Su colegiatura está pendiente de aprobación por el administrador.',
    modalities: ['presencial'],
    status: 'pending',
    verified: false,
  },
]

const patients = [
  { id: 'u-maria', name: 'María Quispe Huanca', email: 'maria.quispe@nuba.pe', phone: '951111222', city: 'Puno' },
  { id: 'u-carlos', name: 'Carlos Delgado Ramos', email: 'carlos.delgado@nuba.pe', phone: '987654321', city: 'Lima' },
  { id: 'u-rosa', name: 'Rosa Mamani Choque', email: 'rosa.mamani@nuba.pe', phone: '951333444', city: 'Arequipa' },
  { id: 'u-jorge', name: 'Jorge Pinto Vilca', email: 'jorge.pinto@nuba.pe', phone: '984112233', city: 'Puno' },
  { id: 'u-ana', name: 'Ana Luque Torres', email: 'ana.luque@nuba.pe', phone: '956778899', city: 'Lima' },
]

const users = [
  {
    id: 'u-admin',
    name: 'Andrea Salazar',
    email: 'admin@nuba.pe',
    password: PASSWORD,
    role: 'admin',
    phone: '951000001',
    city: 'Lima',
    doctorId: null,
  },
  ...patients.map((patient) => ({
    ...patient,
    password: PASSWORD,
    role: 'patient',
    doctorId: null,
  })),
  ...doctorDefs.map((doctor) => ({
    id: doctor.userId,
    name: doctor.name,
    email: doctor.email,
    password: PASSWORD,
    role: 'doctor',
    phone: doctor.phone,
    city: doctor.city,
    doctorId: doctor.id,
  })),
]

const appointmentSeeds = [
  { id: 'a-u1', patientId: 'u-maria', doctorId: 'd1', date: '2026-12-01', time: '10:00', modality: 'presencial', status: 'scheduled' },
  { id: 'a-u2', patientId: 'u-carlos', doctorId: 'd1', date: '2026-12-01', time: '15:00', modality: 'teleconsulta', status: 'scheduled' },
  { id: 'a-u3', patientId: 'u-maria', doctorId: 'd5', date: '2026-12-03', time: '09:00', modality: 'teleconsulta', status: 'scheduled' },
  { id: 'a-u4', patientId: 'u-carlos', doctorId: 'd2', date: '2026-12-02', time: '11:30', modality: 'presencial', status: 'scheduled' },
  { id: 'a-u5', patientId: 'u-rosa', doctorId: 'd4', date: '2026-12-04', time: '15:00', modality: 'presencial', status: 'scheduled' },
  { id: 'a-u6', patientId: 'u-ana', doctorId: 'd3', date: '2026-12-02', time: '10:00', modality: 'presencial', status: 'scheduled' },
  { id: 'a-u7', patientId: 'u-jorge', doctorId: 'd7', date: '2026-12-05', time: '09:00', modality: 'presencial', status: 'scheduled' },
  { id: 'a-c1', patientId: 'u-maria', doctorId: 'd9', date: '2026-11-12', time: '10:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'Me sentí escuchada. La sesión fue clara y salí con herramientas concretas para la ansiedad.' },
  { id: 'a-c2', patientId: 'u-maria', doctorId: 'd6', date: '2026-11-20', time: '11:30', modality: 'presencial', status: 'completed', reviewed: false },
  { id: 'a-c3', patientId: 'u-carlos', doctorId: 'd7', date: '2026-11-18', time: '09:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 4, comment: 'Atención puntual y una explicación sencilla del tratamiento. El consultorio es pequeño, pero está ordenado.' },
  { id: 'a-c4', patientId: 'u-rosa', doctorId: 'd9', date: '2026-11-08', time: '16:30', modality: 'teleconsulta', status: 'completed', reviewed: true, rating: 5, comment: 'La teleconsulta fue estable y muy humana. La recomiendo para seguimiento.' },
  { id: 'a-c5', patientId: 'u-jorge', doctorId: 'd1', date: '2026-11-15', time: '09:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'Revisó mis exámenes con calma y ajustó la medicación para la presión.' },
  { id: 'a-c6', patientId: 'u-ana', doctorId: 'd1', date: '2026-11-05', time: '16:30', modality: 'teleconsulta', status: 'completed', reviewed: true, rating: 5, comment: 'La consulta virtual fue ordenada. Me explicó las señales de alerta sin alarmarme.' },
  { id: 'a-c7', patientId: 'u-carlos', doctorId: 'd1', date: '2026-10-28', time: '11:30', modality: 'presencial', status: 'completed', reviewed: true, rating: 4, comment: 'Buen diagnóstico. La espera en sala fue algo larga, pero la consulta valió la pena.' },
  { id: 'a-c8', patientId: 'u-rosa', doctorId: 'd3', date: '2026-11-11', time: '15:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'Trató mi dermatitis con un plan claro. La piel mejoró en dos semanas.' },
  { id: 'a-c9', patientId: 'u-ana', doctorId: 'd3', date: '2026-10-22', time: '10:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 4, comment: 'Profesional y cuidadosa. Me indicó productos que sí consigo en Lima.' },
  { id: 'a-c10', patientId: 'u-jorge', doctorId: 'd5', date: '2026-11-09', time: '15:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'Llevé a mi hijo y tuvo mucha paciencia. Explicó la fiebre sin prisas.' },
  { id: 'a-c11', patientId: 'u-maria', doctorId: 'd5', date: '2026-10-30', time: '10:00', modality: 'teleconsulta', status: 'completed', reviewed: true, rating: 4, comment: 'Útil para un control rápido desde Puno. El tiempo de consulta se quedó un poco corto.' },
  { id: 'a-c12', patientId: 'u-ana', doctorId: 'd2', date: '2026-11-02', time: '09:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'En Arequipa se agradece un cardiólogo tan claro. Salí con indicaciones por escrito.' },
  { id: 'a-c13', patientId: 'u-jorge', doctorId: 'd4', date: '2026-11-14', time: '11:30', modality: 'presencial', status: 'completed', reviewed: true, rating: 4, comment: 'Buen trato en Puno y un precio justo. El seguimiento lo haré por teleconsulta.' },
  { id: 'a-c14', patientId: 'u-carlos', doctorId: 'd6', date: '2026-10-19', time: '15:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 5, comment: 'Muy atento con mi sobrino. La clínica de San Borja es fácil de ubicar.' },
  { id: 'a-c15', patientId: 'u-rosa', doctorId: 'd2', date: '2026-11-21', time: '18:00', modality: 'teleconsulta', status: 'completed', reviewed: true, rating: 4, comment: 'Resolvió mis dudas del holter y se conectó a la hora exacta.' },
  { id: 'a-c16', patientId: 'u-ana', doctorId: 'd6', date: '2026-11-03', time: '09:00', modality: 'presencial', status: 'completed', reviewed: true, rating: 4, comment: 'El control de crecimiento fue completo. Me hubiera gustado un poco más de tiempo para preguntas.' },
  { id: 'a-x1', patientId: 'u-maria', doctorId: 'd3', date: '2026-11-22', time: '16:30', modality: 'presencial', status: 'cancelled' },
]

function scheduleFor(doctorId) {
  const booked = appointmentSeeds.filter((item) => item.doctorId === doctorId && item.status === 'scheduled')
  return DATES.map((date) => ({
    date,
    slots: TIMES.map((time) => {
      const isBooked = booked.some((item) => item.date === date && item.time === time)
      const blocked = !isBooked && date === '2026-12-03' && time === '18:00'
      return { time, available: !isBooked && !blocked, booked: isBooked }
    }),
  }))
}

const doctors = doctorDefs.map((doctor) => ({
  id: doctor.id,
  userId: doctor.userId,
  name: doctor.name,
  specialty: doctor.specialty,
  city: doctor.city,
  price: doctor.price,
  cmp: doctor.cmp,
  clinic: doctor.clinic,
  address: doctor.address,
  bio: doctor.bio,
  phone: doctor.phone,
  modalities: doctor.modalities,
  education: doctor.education,
  experienceYears: doctor.experienceYears,
  rating: 0,
  reviewCount: 0,
  verified: doctor.verified,
  status: doctor.status,
  schedule: scheduleFor(doctor.id),
}))

const appointments = appointmentSeeds.map((item) => {
  const doctor = doctors.find((entry) => entry.id === item.doctorId)
  return {
    id: item.id,
    patientId: item.patientId,
    doctorId: item.doctorId,
    date: item.date,
    time: item.time,
    modality: item.modality,
    status: item.status,
    price: doctor.price,
    createdAt: `${item.date}T14:00:00.000Z`,
    reviewed: Boolean(item.reviewed),
  }
})

const reviews = appointmentSeeds
  .filter((item) => item.reviewed && item.comment)
  .map((item) => {
    const patient = patients.find((entry) => entry.id === item.patientId)
    return {
      id: `r-${item.id}`,
      doctorId: item.doctorId,
      patientId: item.patientId,
      patientName: patient.name,
      appointmentId: item.id,
      rating: item.rating,
      comment: item.comment,
      date: item.date,
    }
  })

const db = { version: 1, users, doctors, appointments, reviews }
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'initialDb.json')
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, `${JSON.stringify(db, null, 2)}\n`, 'utf8')
console.log(`Wrote ${users.length} users, ${doctors.length} doctors, ${appointments.length} appointments, ${reviews.length} reviews`)
