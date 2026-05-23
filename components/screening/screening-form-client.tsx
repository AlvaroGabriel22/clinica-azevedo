'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatPrice, formatTime, getEndTime } from '@/lib/utils/format'
import { ScreeningSlotPicker } from './screening-slot-picker'
import type { Psychologist } from '@/lib/types'

const SYMPTOMS = [
  'Ansiedade', 'Depressão', 'Insônia', 'Estresse', 'Pânico',
  'Baixa autoestima', 'Dificuldades relacionais', 'Luto', 'Trauma',
  'Burnout', 'Problemas familiares', 'Outro',
]

const PREFERRED_DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const schema = z.object({
  full_name: z.string().min(3, 'Nome completo obrigatório'),
  email: z.string().email('E-mail inválido'),
  phone: z.string().min(10, 'Telefone inválido'),
  birth_date: z.string().optional(),
  gender: z.string().optional(),
  occupation: z.string().optional(),
  main_complaint: z.string().min(20, 'Descreva um pouco mais sobre o que está sentindo (mínimo 20 caracteres)'),
  symptom_duration: z.string().optional(),
  previous_therapy: z.boolean().default(false),
  previous_therapy_details: z.string().optional(),
  current_medications: z.boolean().default(false),
  current_medications_details: z.string().optional(),
  plan_id: z.string().optional(),
  preferred_psychologist_id: z.string().optional(),
  preferred_time: z.string().optional(),
  how_found_us: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  psychologists: Psychologist[]
  plans: { id: string; name: string; price_cents: number; sessions_per_month: number | null }[]
}

export function ScreeningFormClient({ psychologists, plans }: Props) {
  const [step, setStep] = useState(1)
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const [selectedTime, setSelectedTime] = useState<string | undefined>()
  const [selectedPsychologistForSlot, setSelectedPsychologistForSlot] = useState<
    string | undefined
  >()
  const [modality, setModality] = useState<'presencial' | 'online'>('presencial')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const previousTherapy = watch('previous_therapy')
  const currentMedications = watch('current_medications')
  const preferredPsychologistId = watch('preferred_psychologist_id')

  const calendarPsychologists = preferredPsychologistId
    ? psychologists.filter((p) => p.id === preferredPsychologistId)
    : psychologists

  const slotPsychologist =
    selectedPsychologistForSlot
      ? psychologists.find((p) => p.id === selectedPsychologistForSlot)
      : undefined

  function toggleSymptom(s: string) {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    )
  }

  function toggleDay(d: string) {
    setSelectedDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    )
  }

  function goToNextStep() {
    setStep((current) => Math.min(current + 1, TOTAL_STEPS))
  }

  function goToPreviousStep() {
    setStep((current) => Math.max(current - 1, 1))
  }

  async function onSubmit(data: FormData) {
    setLoading(true)
    const supabase = createClient()

    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .insert({
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        birth_date: data.birth_date || null,
        gender: data.gender || null,
        occupation: data.occupation || null,
        how_found_us: data.how_found_us || null,
      })
      .select('id')
      .single()

    if (patientError || !patient) {
      toast.error('Erro ao registrar paciente. Por favor, tente novamente.')
      setLoading(false)
      return
    }

    const hasSlot = Boolean(selectedDate && selectedTime && selectedPsychologistForSlot)

    const { error: screeningError } = await supabase.from('screening_forms').insert({
      ...data,
      patient_id: patient.id,
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : null,
      preferred_days: selectedDays.length > 0 ? selectedDays : null,
      preferred_psychologist_id: data.preferred_psychologist_id || null,
      plan_id: data.plan_id || null,
      birth_date: data.birth_date || null,
      status: hasSlot ? 'agendado' : 'pendente',
    })

    if (screeningError) {
      toast.error('Erro ao enviar formulário. Por favor, tente novamente.')
      setLoading(false)
      return
    }

    if (hasSlot && selectedDate && selectedTime && selectedPsychologistForSlot) {
      const endTime = getEndTime(selectedTime, 50)
      const { error: appointmentError } = await supabase.from('appointments').insert({
        patient_id: patient.id,
        psychologist_id: selectedPsychologistForSlot,
        plan_id: data.plan_id || null,
        appointment_date: selectedDate,
        start_time: `${selectedTime}:00`,
        end_time: `${endTime}:00`,
        modality,
        status: 'agendado',
        patient_notes: 'Agendado via formulário de triagem (aguardando confirmação)',
      })

      if (appointmentError) {
        toast.error(
          'Triagem enviada, mas houve um erro ao reservar o horário. Nossa equipe entrará em contato.'
        )
        setSubmitted(true)
        setLoading(false)
        return
      }
    }

    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    const hasReservedSlot = Boolean(selectedDate && selectedTime && slotPsychologist)
    return (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-[#6BAA8E]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-8 h-8 text-[#6BAA8E]" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-stone-800 mb-3">
          {hasReservedSlot ? 'Sua consulta foi pré-agendada!' : 'Formulário enviado com sucesso!'}
        </h2>
        {hasReservedSlot && selectedDate && selectedTime && slotPsychologist ? (
          <>
            <div className="bg-[#6BAA8E]/5 rounded-xl p-5 border border-[#6BAA8E]/20 max-w-md mx-auto mb-5 text-left">
              <div className="flex items-center gap-2 text-[#6BAA8E] font-medium mb-3 justify-center">
                <Calendar className="w-4 h-4" />
                Resumo do agendamento
              </div>
              <div className="space-y-1.5 text-sm text-stone-600">
                <div className="flex justify-between">
                  <span className="text-stone-400">Profissional:</span>
                  <span className="font-medium">{slotPsychologist.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Data:</span>
                  <span className="font-medium">
                    {format(new Date(selectedDate + 'T12:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Horário:</span>
                  <span className="font-medium">{formatTime(selectedTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Modalidade:</span>
                  <span className="font-medium capitalize">{modality}</span>
                </div>
              </div>
            </div>
            <p className="text-stone-500 leading-relaxed mb-2 max-w-md mx-auto">
              Nossa equipe vai confirmar sua sessão por e-mail ou telefone em até 1 dia útil. Caso precise reagendar, é só responder ao contato.
            </p>
          </>
        ) : (
          <>
            <p className="text-stone-500 leading-relaxed mb-2 max-w-md mx-auto">
              Nossa equipe analisará seu formulário e entrará em contato em breve pelo e-mail ou telefone informados para agendar sua primeira sessão.
            </p>
            <p className="text-stone-400 text-sm">
              Prazo médio de resposta: até 1 dia útil.
            </p>
          </>
        )}
      </div>
    )
  }

  const TOTAL_STEPS = 5

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        {/* Barra de progresso */}
        <div className="h-1.5 bg-stone-100">
          <div
            className="h-full bg-[#6BAA8E] transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>

        <div className="p-7 sm:p-9">
          {/* Indicador de etapa */}
          <div className="flex items-center justify-between mb-7">
            <span className="text-sm text-stone-400">
              Etapa {step} de {TOTAL_STEPS}
            </span>
            <div className="flex gap-1.5">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i + 1 <= step ? 'w-6 bg-[#6BAA8E]' : 'w-3 bg-stone-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Passo 1: Dados pessoais */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800 mb-1">Seus dados</h2>
                <p className="text-stone-400 text-sm">Todas as informações são sigilosas e protegidas.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label className="text-stone-700 font-medium">Nome completo *</Label>
                  <Input placeholder="Seu nome completo" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('full_name')} />
                  {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-stone-700 font-medium">E-mail *</Label>
                  <Input type="email" placeholder="seu@email.com" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('email')} />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-stone-700 font-medium">Telefone / WhatsApp *</Label>
                  <Input type="tel" placeholder="(11) 99999-9999" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('phone')} />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-stone-700 font-medium">Data de nascimento</Label>
                  <Input type="date" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('birth_date')} />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-stone-700 font-medium">Gênero</Label>
                  <select
                    className="w-full h-11 rounded-xl border border-stone-200 bg-[#F0F7F4] px-3 text-sm text-stone-700 focus:outline-none focus:border-[#6BAA8E]"
                    {...register('gender')}
                  >
                    <option value="">Prefiro não informar</option>
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                    <option value="nao_binario">Não-binário</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label className="text-stone-700 font-medium">Profissão / Ocupação</Label>
                  <Input placeholder="Ex.: Analista de sistemas" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('occupation')} />
                </div>
              </div>
            </div>
          )}

          {/* Passo 2: Motivo e sintomas */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800 mb-1">Como você está se sentindo?</h2>
                <p className="text-stone-400 text-sm">Não precisa ser perfeito. Escreva como puder.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Motivo principal da consulta *</Label>
                <textarea
                  placeholder="Descreva brevemente o que tem te incomodado ou o que te motivou a buscar ajuda..."
                  rows={4}
                  className="w-full rounded-xl border border-stone-200 bg-[#F0F7F4] px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-[#6BAA8E] focus:ring-2 focus:ring-[#6BAA8E]/20 resize-none"
                  {...register('main_complaint')}
                />
                {errors.main_complaint && <p className="text-xs text-red-500">{errors.main_complaint.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-stone-700 font-medium">Sintomas que tem experimentado</Label>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOMS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSymptom(s)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        selectedSymptoms.includes(s)
                          ? 'bg-[#6BAA8E] border-[#6BAA8E] text-white'
                          : 'bg-[#F0F7F4] border-stone-200 text-stone-600 hover:border-[#6BAA8E]/40'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Há quanto tempo sente isso?</Label>
                <select
                  className="w-full h-11 rounded-xl border border-stone-200 bg-[#F0F7F4] px-3 text-sm text-stone-700 focus:outline-none focus:border-[#6BAA8E]"
                  {...register('symptom_duration')}
                >
                  <option value="">Não sei/prefiro não dizer</option>
                  <option value="menos_1_mes">Menos de 1 mês</option>
                  <option value="1_3_meses">1 a 3 meses</option>
                  <option value="3_6_meses">3 a 6 meses</option>
                  <option value="6_12_meses">6 meses a 1 ano</option>
                  <option value="mais_1_ano">Mais de 1 ano</option>
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-stone-700 font-medium">Já fez terapia antes?</Label>
                  <div className="flex gap-3">
                    {[{ value: true, label: 'Sim' }, { value: false, label: 'Não' }].map(({ value, label }) => (
                      <label key={label} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value={String(value)}
                          className="accent-[#6BAA8E]"
                          {...register('previous_therapy', { setValueAs: (v) => v === 'true' })}
                        />
                        <span className="text-sm text-stone-600">{label}</span>
                      </label>
                    ))}
                  </div>
                  {previousTherapy && (
                    <Input
                      placeholder="Por quanto tempo? Qual abordagem?"
                      className="bg-[#F0F7F4] border-stone-200 h-10 text-sm"
                      {...register('previous_therapy_details')}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-stone-700 font-medium">Usa alguma medicação?</Label>
                  <div className="flex gap-3">
                    {[{ value: true, label: 'Sim' }, { value: false, label: 'Não' }].map(({ value, label }) => (
                      <label key={label} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value={String(value)}
                          className="accent-[#6BAA8E]"
                          {...register('current_medications', { setValueAs: (v) => v === 'true' })}
                        />
                        <span className="text-sm text-stone-600">{label}</span>
                      </label>
                    ))}
                  </div>
                  {currentMedications && (
                    <Input
                      placeholder="Qual(is) medicamento(s)?"
                      className="bg-[#F0F7F4] border-stone-200 h-10 text-sm"
                      {...register('current_medications_details')}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Passo 3: Preferências */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800 mb-1">Suas preferências</h2>
                <p className="text-stone-400 text-sm">Nos ajude a encontrar o melhor encaixe para você.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Psicólogo preferido</Label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 cursor-pointer hover:border-[#6BAA8E]/40 bg-[#F0F7F4]">
                    <input
                      type="radio"
                      value=""
                      className="accent-[#6BAA8E]"
                      {...register('preferred_psychologist_id')}
                    />
                    <span className="text-sm text-stone-600">Sem preferência</span>
                  </label>
                  {psychologists.map((psy) => (
                    <label
                      key={psy.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 cursor-pointer hover:border-[#6BAA8E]/40 bg-[#F0F7F4]"
                    >
                      <input
                        type="radio"
                        value={psy.id}
                        className="accent-[#6BAA8E]"
                        {...register('preferred_psychologist_id')}
                      />
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: psy.color }}
                      >
                        {psy.name.split(' ').slice(-1)[0][0]}
                      </div>
                      <span className="text-sm text-stone-700 font-medium">{psy.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-stone-700 font-medium">Dias preferidos para sessão</Label>
                <div className="flex flex-wrap gap-2">
                  {PREFERRED_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        selectedDays.includes(d)
                          ? 'bg-[#6BAA8E] border-[#6BAA8E] text-white'
                          : 'bg-[#F0F7F4] border-stone-200 text-stone-600 hover:border-[#6BAA8E]/40'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Turno preferido</Label>
                <select
                  className="w-full h-11 rounded-xl border border-stone-200 bg-[#F0F7F4] px-3 text-sm text-stone-700 focus:outline-none focus:border-[#6BAA8E]"
                  {...register('preferred_time')}
                >
                  <option value="">Sem preferência</option>
                  <option value="manha">Manhã (8h–12h)</option>
                  <option value="tarde">Tarde (12h–18h)</option>
                  <option value="noite">Noite (18h–20h)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Plano de interesse</Label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 cursor-pointer hover:border-[#6BAA8E]/40 bg-[#F0F7F4]">
                    <input type="radio" value="" className="accent-[#6BAA8E]" {...register('plan_id')} />
                    <span className="text-sm text-stone-600">Ainda não sei / Quero mais informações</span>
                  </label>
                  {plans.map((plan) => (
                    <label
                      key={plan.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-stone-200 cursor-pointer hover:border-[#6BAA8E]/40 bg-[#F0F7F4]"
                    >
                      <div className="flex items-center gap-3">
                        <input type="radio" value={plan.id} className="accent-[#6BAA8E]" {...register('plan_id')} />
                        <span className="text-sm text-stone-700 font-medium">{plan.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-stone-700 flex-shrink-0">
                        {formatPrice(plan.price_cents)}
                        {plan.sessions_per_month ? '/mês' : ''}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-stone-700 font-medium">Como nos conheceu?</Label>
                <select
                  className="w-full h-11 rounded-xl border border-stone-200 bg-[#F0F7F4] px-3 text-sm text-stone-700 focus:outline-none focus:border-[#6BAA8E]"
                  {...register('how_found_us')}
                >
                  <option value="">Selecione...</option>
                  <option value="google">Pesquisa no Google</option>
                  <option value="instagram">Instagram</option>
                  <option value="indicacao">Indicação de amigo/familiar</option>
                  <option value="medico">Indicação médica</option>
                  <option value="outro">Outro</option>
                </select>
              </div>
            </div>
          )}

          {/* Passo 4: Agendamento (calendário) */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800 mb-1">
                  Agende sua primeira consulta
                </h2>
                <p className="text-stone-400 text-sm">
                  {preferredPsychologistId
                    ? 'Escolha o melhor dia e horário com o psicólogo selecionado.'
                    : 'Escolha o melhor dia e horário. Vamos encaixar com um dos nossos profissionais disponíveis.'}
                </p>
              </div>

              {calendarPsychologists.length === 0 ? (
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 text-sm text-stone-500">
                  Nenhum psicólogo disponível no momento. Você pode prosseguir e nossa equipe entrará em contato para agendar.
                </div>
              ) : (
                <ScreeningSlotPicker
                  psychologists={calendarPsychologists}
                  selectedDate={selectedDate}
                  selectedTime={selectedTime}
                  selectedPsychologistId={selectedPsychologistForSlot}
                  onSelect={(date, time, psyId) => {
                    setSelectedDate(date)
                    setSelectedTime(time)
                    setSelectedPsychologistForSlot(psyId)
                  }}
                />
              )}

              <div>
                <Label className="text-stone-700 font-medium mb-2 block">Modalidade</Label>
                <div className="flex gap-3">
                  {(['presencial', 'online'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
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

              {!selectedDate || !selectedTime ? (
                <p className="text-xs text-stone-400">
                  Você pode pular esta etapa e nossa equipe entrará em contato para agendar.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate(undefined)
                    setSelectedTime(undefined)
                    setSelectedPsychologistForSlot(undefined)
                  }}
                  className="text-xs text-stone-400 hover:text-stone-600 underline"
                >
                  Limpar seleção de horário
                </button>
              )}
            </div>
          )}

          {/* Passo 5: Confirmação */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800 mb-1">Tudo certo!</h2>
                <p className="text-stone-400 text-sm">
                  Revise suas informações e envie o formulário para nossa equipe.
                </p>
              </div>

              {selectedDate && selectedTime && slotPsychologist && (
                <div className="bg-[#6BAA8E]/5 rounded-xl p-5 border border-[#6BAA8E]/20">
                  <div className="flex items-center gap-2 text-[#6BAA8E] font-medium mb-3">
                    <Calendar className="w-4 h-4" />
                    Resumo do agendamento
                  </div>
                  <div className="space-y-1.5 text-sm text-stone-600">
                    <div className="flex justify-between">
                      <span className="text-stone-400">Profissional:</span>
                      <span className="font-medium">{slotPsychologist.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400">Data:</span>
                      <span className="font-medium">
                        {format(new Date(selectedDate + 'T12:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400">Horário:</span>
                      <span className="font-medium">{formatTime(selectedTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400">Modalidade:</span>
                      <span className="font-medium capitalize">{modality}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-[#6BAA8E]/5 rounded-xl p-5 border border-[#6BAA8E]/20 space-y-3">
                <p className="text-sm text-stone-600 leading-relaxed">
                  {selectedDate && selectedTime
                    ? 'Ao enviar, sua sessão ficará pré-agendada. Nossa equipe confirmará o atendimento em até 1 dia útil.'
                    : 'Ao enviar este formulário, nossa equipe receberá suas informações e entrará em contato em até 1 dia útil para confirmar o agendamento da sua primeira sessão.'}
                </p>
                <p className="text-sm text-stone-500">
                  Todas as informações fornecidas são confidenciais e protegidas pelo sigilo profissional.
                </p>
              </div>
            </div>
          )}

          {/* Navegação */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-stone-100">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={goToPreviousStep}
                className="gap-2 border-stone-200"
              >
                <ChevronLeft className="w-4 h-4" />
                Voltar
              </Button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS ? (
              <Button
                type="button"
                onClick={goToNextStep}
                className="gap-2 bg-[#6BAA8E] hover:bg-[#5A9678] text-white"
              >
                Continuar
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={loading}
                className="gap-2 bg-[#6BAA8E] hover:bg-[#5A9678] text-white min-w-36"
              >
                {loading ? 'Enviando...' : 'Enviar formulário'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
