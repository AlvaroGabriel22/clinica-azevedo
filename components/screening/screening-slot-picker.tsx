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
  psychologistIds: string[]
}

interface Props {
  psychologists: Psychologist[]
  onSelect: (date: string, time: string, psychologistId: string) => void
  selectedDate?: string
  selectedTime?: string
  selectedPsychologistId?: string
}

export function ScreeningSlotPicker({
  psychologists,
  onSelect,
  selectedDate,
  selectedTime,
  selectedPsychologistId,
}: Props) {
  const [weekStart, setWeekStart] = useState(() => startOfDay(new Date()))
  const [slots, setSlots] = useState<Record<string, TimeSlot[]>>({})
  const [loading, setLoading] = useState(false)

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const psychologistIds = psychologists.map((p) => p.id)
  const isMulti = psychologists.length > 1
  const psychologistsById = new Map(psychologists.map((p) => [p.id, p]))

  const loadSlots = useCallback(async () => {
    if (psychologistIds.length === 0) {
      setSlots({})
      return
    }
    setLoading(true)
    const supabase = createClient()

    const { data: availability } = await supabase
      .from('psychologist_availability')
      .select('*')
      .in('psychologist_id', psychologistIds)
      .eq('is_active', true)

    const dateStrings = days.map((d) => format(d, 'yyyy-MM-dd'))
    const { data: booked } = await supabase
      .from('appointments')
      .select('psychologist_id, appointment_date, start_time')
      .in('psychologist_id', psychologistIds)
      .in('appointment_date', dateStrings)
      .in('status', ['agendado', 'confirmado'])

    const bookedSet = new Set(
      (booked ?? []).map(
        (b) =>
          `${b.psychologist_id}_${toAppointmentDateKey(b.appointment_date)}_${toSlotTimeKey(b.start_time)}`
      )
    )

    const newSlots: Record<string, TimeSlot[]> = {}

    for (const day of days) {
      const dateStr = format(day, 'yyyy-MM-dd')
      const dayOfWeek = day.getDay()

      if (isBefore(day, startOfDay(new Date()))) {
        newSlots[dateStr] = []
        continue
      }

      const slotMap = new Map<string, string[]>()

      for (const psyId of psychologistIds) {
        const avail = (availability ?? []).find(
          (a) => a.psychologist_id === psyId && a.day_of_week === dayOfWeek
        )
        if (!avail) continue

        const times = generateTimeSlots(
          avail.start_time,
          avail.end_time,
          avail.session_duration_minutes ?? 50,
          avail.break_between_sessions_minutes ?? 10
        )

        for (const time of times) {
          if (!bookedSet.has(`${psyId}_${toAppointmentDateKey(dateStr)}_${toSlotTimeKey(time)}`)) {
            const list = slotMap.get(time) ?? []
            list.push(psyId)
            slotMap.set(time, list)
          }
        }
      }

      const sortedTimes = Array.from(slotMap.keys()).sort()
      newSlots[dateStr] = sortedTimes.map((time) => ({
        time,
        available: (slotMap.get(time) ?? []).length > 0,
        psychologistIds: slotMap.get(time) ?? [],
      }))
    }

    setSlots(newSlots)
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [psychologistIds.join(','), weekStart])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  const selectedPsy =
    selectedPsychologistId !== undefined
      ? psychologistsById.get(selectedPsychologistId)
      : undefined

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
        <button
          type="button"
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
          type="button"
          onClick={() => setWeekStart((d) => addDays(d, 7))}
          className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-stone-600" />
        </button>
      </div>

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
              type="button"
              onClick={() => {
                if (!isPast && hasSlots) {
                  const firstAvailable = daySlots.find((s) => s.available)
                  if (firstAvailable) {
                    onSelect(dateStr, firstAvailable.time, firstAvailable.psychologistIds[0])
                  }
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
              <span
                className={`text-xs font-medium ${
                  isSelected ? 'text-white/80' : 'text-stone-400'
                }`}
              >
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
                : 'Selecione um dia para ver os horários disponíveis'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              Horários disponíveis –{' '}
              {format(new Date(selectedDate + 'T12:00:00'), "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {slots[selectedDate]?.map((slot) => {
                const isSlotSelected = selectedTime === slot.time
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slot.available}
                    onClick={() =>
                      slot.available && onSelect(selectedDate, slot.time, slot.psychologistIds[0])
                    }
                    className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                      isSlotSelected
                        ? 'bg-[#6BAA8E] border-[#6BAA8E] text-white shadow-sm'
                        : slot.available
                        ? 'bg-[#6BAA8E]/5 border-[#6BAA8E]/20 text-[#6BAA8E] hover:bg-[#6BAA8E]/10'
                        : 'bg-stone-50 border-stone-100 text-stone-300 cursor-not-allowed line-through'
                    }`}
                  >
                    {slot.time}
                  </button>
                )
              })}
            </div>
            {isMulti && selectedTime && selectedPsy && (
              <div className="flex items-center gap-2 text-xs text-stone-500 pt-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                  style={{ backgroundColor: selectedPsy.color }}
                >
                  {selectedPsy.name.split(' ').slice(-1)[0][0]}
                </div>
                <span>
                  Atendimento com <span className="font-semibold text-stone-700">{selectedPsy.name}</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
