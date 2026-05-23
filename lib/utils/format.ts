import { format, parseISO, addMinutes } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AppointmentStatus } from '@/lib/types'

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
}

export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: ptBR })
}

/** Converte hora vinda do Postgres/PostgREST (time, ISO com T, etc.) para "HH:mm". */
export function toSlotTimeKey(time: unknown): string {
  if (time == null || time === '') return ''
  let raw = String(time).trim()
  if (raw.includes('T')) {
    const afterT = raw.split('T')[1] ?? ''
    raw = (afterT.split(/[+-]/)[0] ?? afterT).split('.')[0] ?? raw
  }
  const parts = raw.split(':').map((p) => parseInt(p, 10))
  const h = parts[0]
  const m = parts[1]
  if (!Number.isFinite(h) || !Number.isFinite(m)) return ''
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Normaliza data de agendamento para "yyyy-MM-dd" (evita ISO completo vs date-only). */
export function toAppointmentDateKey(date: unknown): string {
  if (date == null || date === '') return ''
  const raw = String(date).trim()
  const m = raw.match(/^(\d{4}-\d{2}-\d{2})/)
  if (m) return m[1]!
  try {
    return format(parseISO(raw), 'yyyy-MM-dd')
  } catch {
    return raw.slice(0, 10)
  }
}

export function formatTime(timeStr: string): string {
  const key = toSlotTimeKey(timeStr)
  return key || String(timeStr).slice(0, 5)
}

export function formatAppointmentDateTime(date: string, time: string): string {
  return `${formatDateShort(date)} às ${formatTime(time)}`
}

export function getEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number)
  const startDate = new Date(2000, 0, 1, hours, minutes)
  const endDate = addMinutes(startDate, durationMinutes)
  return format(endDate, 'HH:mm')
}

export function generateTimeSlots(
  startTime: string,
  endTime: string,
  sessionDuration: number,
  breakDuration: number
): string[] {
  const slots: string[] = []
  const startKey = toSlotTimeKey(startTime)
  const endKey = toSlotTimeKey(endTime)
  if (!startKey || !endKey) return []

  const [startH, startM] = startKey.split(':').map((v) => parseInt(v, 10))
  const [endH, endM] = endKey.split(':').map((v) => parseInt(v, 10))
  if (![startH, startM, endH, endM].every((n) => Number.isFinite(n))) return []

  let current = new Date(2000, 0, 1, startH, startM)
  const end = new Date(2000, 0, 1, endH, endM)

  while (current < end) {
    const slotEnd = addMinutes(current, sessionDuration)
    if (slotEnd <= end) {
      slots.push(format(current, 'HH:mm'))
    }
    current = addMinutes(current, sessionDuration + breakDuration)
  }

  return slots
}

export const DAY_NAMES = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

export const DAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
  faltou: 'Faltou',
  reagendado: 'Reagendado',
}

export const STATUS_COLORS: Record<AppointmentStatus, string> = {
  agendado: 'bg-blue-100 text-blue-700',
  confirmado: 'bg-emerald-100 text-emerald-700',
  concluido: 'bg-stone-100 text-stone-600',
  cancelado: 'bg-red-100 text-red-600',
  faltou: 'bg-orange-100 text-orange-600',
  reagendado: 'bg-yellow-100 text-yellow-700',
}
