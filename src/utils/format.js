export function todayIso(base = new Date()) {
  const date = new Date(base)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function formatLongDate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(year, month - 1, day).toLocaleDateString('es-PE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatFullDate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(year, month - 1, day).toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function dayLabel(iso) {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (iso === todayIso()) return 'Hoy'
  if (iso === todayIso(tomorrow)) return 'Mañana'
  return formatLongDate(iso)
}

export function money(value) {
  return `S/ ${Number(value).toLocaleString('es-PE')}`
}

export function modalityLabel(value) {
  if (value === 'teleconsulta') return 'Teleconsulta'
  if (value === 'presencial') return 'Presencial'
  return value || ''
}

export function statusLabel(value) {
  const labels = {
    scheduled: 'Agendada',
    completed: 'Atendida',
    cancelled: 'Cancelada',
    pending: 'Pendiente',
    active: 'Activo',
    suspended: 'Suspendido',
  }
  return labels[value] ?? value
}

export function toneForStatus(status) {
  if (status === 'completed' || status === 'active') return 'emerald'
  if (status === 'scheduled' || status === 'pending') return 'sky'
  return 'slate'
}

export function initials(name = '') {
  return name
    .replace(/^(Dra\.|Dr\.)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function avatarClass(name = '') {
  const styles = [
    'bg-sky-100 text-sky-700',
    'bg-blue-100 text-blue-700',
    'bg-emerald-100 text-emerald-700',
    'bg-slate-200 text-slate-700',
  ]
  const index = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % styles.length
  return styles[index]
}

export function homeForRole(role) {
  if (role === 'doctor') return '/medico/dashboard'
  if (role === 'admin') return '/admin/dashboard'
  return '/'
}

export function safeInternalPath(value, fallback) {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) return value
  return fallback
}
