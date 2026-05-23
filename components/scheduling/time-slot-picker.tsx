'use client'

import { useState, useEffect, useCallback } from 'react'
import { format, addDays, startOfDay, isBefore, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { generateTimeSlots, DAY_NAMES_SHORT, toAppointmentDateKey, toSlotTimeKey } from '@/lib/utils/format'
import type { Psychologist } from '@/lib/types'

interface TimeSlot {
  time: string
  available: boolean
}

interface Props {
  psychologist: Psychologist
  onSelect: (date: string, time: string) => void
  selectedDate?: string
  selectedTime?: string
}

export function TimeSlotPicker({ psychologist, onSelect, selectedDate, selectedTime }: Props) {
  const [weekStart, setWeekStart] = useState(() => startOfDay(new Date()))
  const [slots, setSlots] = useState<Record<string, TimeSlot[]>>({})
  const [loading, setLoading] = useState(false)

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const loadSlots = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()

    // Busca disponibilidade do psicólogo
    const { data: availability } = await supabase
      .from('psychologist_availability')
      .select('*')
      .eq('psychologist_id', psychologist.id)
      .eq('is_active', true)

    // Busca agendamentos já existentes para as datas da semana
    const dateStrings = days.map((d) => format(d, 'yyyy-MM-dd'))
    const { data: booked } = await supabase
      .from('appointments')
      .select('appointment_date, start_time')
      .eq('psychologist_id', psychologist.id)
      .in('appointment_date', dateStrings)
      .in('status', ['agendado', 'confirmado'])

    const bookedSet = new Set(
      (booked ?? []).map(
        (b) => `${toAppointmentDateKey(b.appointment_date)}_${toSlotTimeKey(b.start_time)}`
      )
    )

    const newSlots: Record<string, TimeSlot[]> = {}

    for (const day of days) {
      const dateStr = format(day, 'yyyy-MM-dd')
      const dayOfWeek = day.getDay()
      const avail = (availability ?? []).find((a) => a.day_of_week === dayOfWeek)

      if (!avail || isBefore(day, startOfDay(new Date()))) {
        newSlots[dateStr] = []
        continue
      }

      const times = generateTimeSlots(
        avail.start_time,
        avail.end_time,
        avail.session_duration_minutes ?? 50,
        avail.break_between_sessions_minutes ?? 10
      )

      newSlots[dateStr] = times.map((time) => ({
        time,
        available: !bookedSet.has(`${toAppointmentDateKey(dateStr)}_${toSlotTimeKey(time)}`),
      }))
    }

    setSlots(newSlots)
    setLoading(false)
  }, [psychologist.id, weekStart])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
      {/* Cabeçalho de navegação */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
        <button
          onClick={() => setWeekStart((d) => addDays(d, -7))}
          disabled={isBefore(addDays(weekStart, -1), startOfDay(new Date()))}
          className="p-1.5 rounded-lg hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-stone-600" />
        </button>
        <span className="text-sm font-medium text-stone-700">
          {format(weekStart, "dd 'de' MMMM", { locale: ptBR })} –{' '}
          {format(addDays(weekStart, 6), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </span>
        <button
          onClick={() => setWeekStart((d) => addDays(d, 7))}
          className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-stone-600" />
        </button>
      </div>

      {/* Grade de dias */}
      <div className="grid grid-cols-7 border-b border-stone-100">
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const isSelected = selectedDate === dateStr
          const isPast = isBefore(day, startOfDay(new Date()))
          const daySlots = slots[dateStr] ?? []
          const hasSlots = daySlots.some((s) => s.available)

          return (
            <button
              key={dateStr}
              onClick={() => {
                if (!isPast && hasSlots) {
                  // Seleciona primeiro slot disponível ao clicar no dia
                  const firstAvailable = daySlots.find((s) => s.available)
                  if (firstAvailable) onSelect(dateStr, firstAvailable.time)
                }
              }}
              disabled={isPast || !hasSlots}
              className={`flex flex-col items-center py-3 gap-0.5 transition-colors border-r border-stone-100 last:border-r-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                isSelected
                  ? 'bg-[#6BAA8E] text-white'
                  : hasSlots && !isPast
                  ? 'hover:bg-[#6BAA8E]/8 cursor-pointer'
                  : ''
              }`}
            >
              <span className={`text-xs font-medium ${isSelected ? 'text-white/80' : 'text-stone-400'}`}>
                {DAY_NAMES_SHORT[day.getDay()]}
              </span>
              <span
                className={`text-sm font-bold ${
                  isSelected ? 'text-white' : isToday(day) ? 'text-[#6BAA8E]' : 'text-stone-700'
                }`}
              >
                {format(day, 'dd')}
              </span>
              {!isPast && (
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                    hasSlots ? (isSelected ? 'bg-white/60' : 'bg-[#6BAA8E]') : 'bg-transparent'
                  }`}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Horários */}
      <div className="p-5">
        {loading ? (
          <div className="flex items-center justify-center py-10 gap-2 text-stone-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Carregando horários...</span>
          </div>
        ) : !selectedDate || (slots[selectedDate]?.length ?? 0) === 0 ? (
          <div className="text-center py-10">
            <Clock className="w-8 h-8 text-stone-300 mx-auto mb-2" />
            <p className="text-stone-400 text-sm">
              {selectedDate
                ? 'Nenhum horário disponível neste dia'
                : 'Selecione um dia para ver os horários'}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">
              Horários disponíveis –{' '}
              {format(new Date(selectedDate + 'T12:00:00'), "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {slots[selectedDate]?.map((slot) => (
                <button
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => slot.available && onSelect(selectedDate, slot.time)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                    selectedTime === slot.time
                      ? 'bg-[#6BAA8E] border-[#6BAA8E] text-white shadow-sm'
                      : slot.available
                      ? 'bg-[#6BAA8E]/5 border-[#6BAA8E]/20 text-[#6BAA8E] hover:bg-[#6BAA8E]/10'
                      : 'bg-stone-50 border-stone-100 text-stone-300 cursor-not-allowed line-through'
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
