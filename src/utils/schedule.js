export function nextSlots(doctor, limit = 3) {
  const result = []
  const days = [...(doctor?.schedule ?? [])].sort((a, b) => a.date.localeCompare(b.date))
  for (const day of days) {
    const slots = [...(day.slots ?? [])].sort((a, b) => a.time.localeCompare(b.time))
    for (const slot of slots) {
      if (!slot.available || slot.booked) continue
      result.push({ date: day.date, time: slot.time })
      if (result.length >= limit) return result
    }
  }
  return result
}
