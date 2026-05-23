'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, addMinutes } from 'date-fns'
import { BadgeCheck, Calendar, CheckCircle, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { TimeSlotPicker } from './time-slot-picker'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatPrice, formatTime } from '@/lib/utils/format'
import type { Psychologist, Plan, Patient } from '@/lib/types'

interface Props {
  psychologists: Psychologist[]
  plans: Plan[]
  patient: Patient
  rescheduleAppointmentId?: string
}

export function ScheduleForm({ psychologists, plans, patient, rescheduleAppointmentId }: Props) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [selectedPsy, setSelectedPsy] = useState<Psychologist | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>()
  const [selectedTime, setSelectedTime] = useState<string>()
  const [modality, setModality] = useState<'presencial' | 'online'>('presencial')
  const [patientNotes, setPatientNotes] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    if (!selectedPsy || !selectedPlan || !selectedDate || !selectedTime) {
      toast.error('Por favor, complete todas as seleções')
      return
    }
    setLoading(true)
    const supabase = createClient()

    const duration = selectedPlan.session_duration_minutes ?? 50
    const [h, m] = selectedTime.split(':').map(Number)
    const startDate = new Date(2000, 0, 1, h, m)
    const endDate = addMinutes(startDate, duration)
    const endTime = format(endDate, 'HH:mm')

    // Se é reagendamento, cancela o anterior
    if (rescheduleAppointmentId) {
      await supabase
        .from('appointments')
        .update({ status: 'reagendado' })
        .eq('id', rescheduleAppointmentId)
    }

    const { error } = await supabase.from('appointments').insert({
      patient_id: patient.id,
      psychologist_id: selectedPsy.id,
      plan_id: selectedPlan.id,
      appointment_date: selectedDate,
      start_time: selectedTime + ':00',
      end_time: endTime + ':00',
      modality,
      patient_notes: patientNotes || null,
      rescheduled_from: rescheduleAppointmentId ?? null,
    })

    if (error) {
      toast.error('Erro ao agendar sessão. Tente novamente.')
      setLoading(false)
      return
    }

    // Cria lembrete 24h antes
    const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}:00`)
    const reminderTime = new Date(appointmentDateTime.getTime() - 24 * 60 * 60 * 1000)
    await supabase.from('appointment_reminders').insert({
      appointment_id: undefined, // será preenchido via query abaixo
    })

    // Busca o appointment criado para criar o lembrete
    const { data: newAppointment } = await supabase
      .from('appointments')
      .select('id')
      .eq('patient_id', patient.id)
      .eq('appointment_date', selectedDate)
      .eq('start_time', selectedTime + ':00')
      .maybeSingle()

    if (newAppointment) {
      await supabase.from('appointment_reminders').insert({
        appointment_id: newAppointment.id,
        reminder_type: 'email',
        scheduled_for: reminderTime.toISOString(),
        message: `Lembrete: você tem uma sessão agendada para ${selectedDate} às ${selectedTime} com ${selectedPsy.name}.`,
      })
    }

    toast.success(rescheduleAppointmentId ? 'Sessão reagendada com sucesso!' : 'Sessão agendada com sucesso!')
    setStep(4) // Tela de confirmação
    setLoading(false)
  }

  if (step === 4) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-10 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#6BAA8E]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-8 h-8 text-[#6BAA8E]" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-stone-800 mb-2">
          {rescheduleAppointmentId ? 'Sessão reagendada!' : 'Sessão agendada!'}
        </h2>
        <p className="text-stone-500 mb-2">
          Sua sessão foi confirmada para{' '}
          <span className="font-semibold text-stone-700">
            {selectedDate && format(new Date(selectedDate + 'T12:00:00'), "dd/MM/yyyy")} às {selectedTime && formatTime(selectedTime)}
          </span>
          {' '}com{' '}
          <span className="font-semibold text-stone-700">{selectedPsy?.name}</span>.
        </p>
        <p className="text-stone-400 text-sm mb-8">
          Você receberá um lembrete por e-mail 24 horas antes da sessão.
        </p>
        <Button
          onClick={() => router.push('/dashboard')}
          className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white w-full"
        >
          Ver meus agendamentos
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Indicador de progresso */}
      <div className="flex items-center gap-2">
        {['Psicólogo', 'Plano', 'Data & Hora'].map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > i + 1
                    ? 'bg-[#6BAA8E] text-white'
                    : step === i + 1
                    ? 'bg-[#6BAA8E] text-white ring-4 ring-[#6BAA8E]/20'
                    : 'bg-stone-200 text-stone-400'
                }`}
              >
                {step > i + 1 ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-sm font-medium hidden sm:block ${
                  step >= i + 1 ? 'text-stone-700' : 'text-stone-400'
                }`}
              >
                {label}
              </span>
            </div>
            {i < 2 && <div className={`flex-1 h-px ${step > i + 1 ? 'bg-[#6BAA8E]' : 'bg-stone-200'}`} />}
          </div>
        ))}
      </div>

      {/* Passo 1: Escolher psicólogo */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-800">Escolha o psicólogo</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {psychologists.map((psy) => (
              <button
                key={psy.id}
                onClick={() => { setSelectedPsy(psy); setStep(2) }}
                className={`text-left bg-white rounded-2xl p-5 border-2 transition-all hover:shadow-md ${
                  selectedPsy?.id === psy.id
                    ? 'border-[#6BAA8E] shadow-md'
                    : 'border-stone-200 hover:border-[#6BAA8E]/40'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-serif font-bold flex-shrink-0"
                    style={{ backgroundColor: psy.color }}
                  >
                    {psy.name.split(' ').slice(-1)[0][0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-800 mb-0.5">{psy.name}</h3>
                    <div className="flex items-center gap-1 text-[#6BAA8E] text-xs mb-2">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {psy.crp}
                    </div>
                    {psy.specialties?.slice(0, 2).map((s) => (
                      <span key={s} className="inline-block text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full mr-1">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Passo 2: Escolher plano */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep(1)} className="text-sm text-stone-400 hover:text-stone-600">
              ← Voltar
            </button>
            <h2 className="font-serif text-xl font-bold text-stone-800">Escolha o plano</h2>
          </div>
          <div className="space-y-3">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => { setSelectedPlan(plan); setStep(3) }}
                className={`w-full text-left bg-white rounded-xl p-5 border-2 transition-all hover:shadow-sm flex items-center justify-between ${
                  selectedPlan?.id === plan.id
                    ? 'border-[#6BAA8E]'
                    : 'border-stone-200 hover:border-[#6BAA8E]/40'
                }`}
              >
                <div>
                  <div className="font-semibold text-stone-800">{plan.name}</div>
                  <div className="text-sm text-stone-500 mt-0.5">{plan.description}</div>
                  <div className="text-xs text-stone-400 mt-1">
                    {plan.sessions_per_month
                      ? `${plan.sessions_per_month} sessões/mês`
                      : 'Sessão avulsa'}{' '}
                    • {plan.session_duration_minutes} min
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div className="font-serif text-xl font-bold text-stone-800">
                    {formatPrice(plan.price_cents)}
                  </div>
                  {plan.sessions_per_month && (
                    <div className="text-xs text-stone-400">/mês</div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Passo 3: Escolher data/hora */}
      {step === 3 && selectedPsy && selectedPlan && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep(2)} className="text-sm text-stone-400 hover:text-stone-600">
              ← Voltar
            </button>
            <h2 className="font-serif text-xl font-bold text-stone-800">Escolha data e horário</h2>
          </div>

          <TimeSlotPicker
            psychologist={selectedPsy}
            onSelect={(date, time) => { setSelectedDate(date); setSelectedTime(time) }}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
          />

          {/* Modalidade */}
          <div>
            <Label className="text-stone-700 font-medium mb-2 block">Modalidade</Label>
            <div className="flex gap-3">
              {(['presencial', 'online'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setModality(m)}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all capitalize ${
                    modality === m
                      ? 'border-[#6BAA8E] bg-[#6BAA8E]/5 text-[#6BAA8E]'
                      : 'border-stone-200 text-stone-500 hover:border-stone-300'
                  }`}
                >
                  {m === 'presencial' ? 'Presencial' : 'Online'}
                </button>
              ))}
            </div>
          </div>

          {/* Observações */}
          <div>
            <Label htmlFor="notes" className="text-stone-700 font-medium mb-2 block">
              Observações <span className="text-stone-400 font-normal">(opcional)</span>
            </Label>
            <textarea
              id="notes"
              value={patientNotes}
              onChange={(e) => setPatientNotes(e.target.value)}
              placeholder="Alguma informação relevante que queira compartilhar..."
              rows={3}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-[#6BAA8E] focus:ring-2 focus:ring-[#6BAA8E]/20 resize-none"
            />
          </div>

          {/* Resumo */}
          {selectedDate && selectedTime && (
            <div className="bg-[#6BAA8E]/5 rounded-xl p-5 border border-[#6BAA8E]/20">
              <div className="flex items-center gap-2 text-[#6BAA8E] font-medium mb-3">
                <Calendar className="w-4 h-4" />
                Resumo do agendamento
              </div>
              <div className="space-y-1.5 text-sm text-stone-600">
                <div className="flex justify-between">
                  <span className="text-stone-400">Psicólogo:</span>
                  <span className="font-medium">{selectedPsy.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Plano:</span>
                  <span className="font-medium">{selectedPlan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Data:</span>
                  <span className="font-medium">
                    {format(new Date(selectedDate + 'T12:00:00'), 'dd/MM/yyyy')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Horário:</span>
                  <span className="font-medium">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Modalidade:</span>
                  <span className="font-medium capitalize">{modality}</span>
                </div>
              </div>
            </div>
          )}

          <Button
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedTime || loading}
            className="w-full bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-medium h-12"
          >
            {loading ? 'Confirmando...' : 'Confirmar agendamento'}
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  )
}
