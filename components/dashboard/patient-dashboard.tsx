'use client'

import Link from 'next/link'
import { format, parseISO, isAfter, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar, CalendarPlus, Clock, User, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils/format'
import type { Patient, Profile, Appointment } from '@/lib/types'

interface Props {
  patient: Patient
  appointments: (Appointment & {
    psychologist: { name: string; crp: string; color: string }
    plan: { name: string } | null
  })[]
  profile: Profile | null
}

export function PatientDashboard({ patient, appointments, profile }: Props) {
  const today = startOfDay(new Date())

  const upcoming = appointments.filter(
    (a) =>
      (a.status === 'agendado' || a.status === 'confirmado') &&
      isAfter(parseISO(a.appointment_date), today)
  )
  const past = appointments.filter(
    (a) => a.status === 'concluido' || a.status === 'cancelado' || a.status === 'faltou'
  )

  const nextAppointment = upcoming[0] ?? null

  return (
    <div className="space-y-7">
      {/* Saudação */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800">
          Olá, {patient.full_name.split(' ')[0]}
        </h1>
        <p className="text-stone-500 mt-1">Bem-vindo(a) ao seu painel de acompanhamento.</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Próxima sessão',
            value: nextAppointment
              ? format(parseISO(nextAppointment.appointment_date), "dd/MM", { locale: ptBR })
              : '—',
            sub: nextAppointment ? formatTime(nextAppointment.start_time) : 'Sem agendamentos',
            icon: Calendar,
            color: 'text-[#6BAA8E] bg-[#6BAA8E]/10',
          },
          {
            label: 'Total de sessões',
            value: appointments.length,
            sub: 'registradas',
            icon: Clock,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Sessões concluídas',
            value: appointments.filter((a) => a.status === 'concluido').length,
            sub: 'realizadas',
            icon: User,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Agendamentos futuros',
            value: upcoming.length,
            sub: 'confirmados',
            icon: CalendarPlus,
            color: 'text-violet-600 bg-violet-50',
          },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-stone-200 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
              <card.icon className="w-5 h-5" />
            </div>
            <div className="font-serif text-2xl font-bold text-stone-800">{card.value}</div>
            <div className="text-xs text-stone-400 mt-0.5">{card.sub}</div>
            <div className="text-sm font-medium text-stone-600 mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Próxima sessão em destaque */}
      {nextAppointment && (
        <div
          className="rounded-2xl p-6 text-white"
          style={{ backgroundColor: nextAppointment.psychologist.color }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-sm font-medium mb-1">Próxima sessão</p>
              <h2 className="font-serif text-2xl font-bold mb-1">
                {format(parseISO(nextAppointment.appointment_date), "EEEE, dd 'de' MMMM", { locale: ptBR })}
              </h2>
              <p className="text-white/80">
                {formatTime(nextAppointment.start_time)} – {formatTime(nextAppointment.end_time)} •{' '}
                {nextAppointment.psychologist.name}
              </p>
              <p className="text-white/60 text-sm mt-1 capitalize">{nextAppointment.modality}</p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-white/40 text-white hover:bg-white/10 shrink-0"
            >
              <Link href="/dashboard/sessoes">Ver detalhes</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Ações rápidas */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/dashboard/agendar"
          className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center justify-between hover:shadow-md hover:border-[#6BAA8E]/30 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#6BAA8E]/10 flex items-center justify-center">
              <CalendarPlus className="w-5 h-5 text-[#6BAA8E]" />
            </div>
            <div>
              <div className="font-semibold text-stone-800 text-sm">Agendar sessão</div>
              <div className="text-xs text-stone-400">Escolha data, horário e psicólogo</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-[#6BAA8E] transition-colors" />
        </Link>

        <Link
          href="/dashboard/sessoes"
          className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center justify-between hover:shadow-md hover:border-[#6BAA8E]/30 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="font-semibold text-stone-800 text-sm">Minhas sessões</div>
              <div className="text-xs text-stone-400">Histórico e próximos agendamentos</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-[#6BAA8E] transition-colors" />
        </Link>
      </div>

      {/* Últimas sessões */}
      {appointments.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-stone-800">Histórico recente</h2>
            <Link
              href="/dashboard/sessoes"
              className="text-sm text-[#6BAA8E] font-medium hover:underline flex items-center gap-1"
            >
              Ver todos <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {appointments.slice(0, 5).map((appt) => (
              <div
                key={appt.id}
                className="bg-white rounded-xl border border-stone-200 p-4 flex items-center gap-4"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-serif font-bold text-sm flex-shrink-0"
                  style={{ backgroundColor: appt.psychologist.color }}
                >
                  {format(parseISO(appt.appointment_date), 'dd')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-stone-800 text-sm truncate">{appt.psychologist.name}</div>
                  <div className="text-xs text-stone-400">
                    {format(parseISO(appt.appointment_date), "dd/MM/yyyy", { locale: ptBR })} •{' '}
                    {formatTime(appt.start_time)}
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[appt.status]}`}>
                  {STATUS_LABELS[appt.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {appointments.length === 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center">
          <Calendar className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-stone-700 mb-2">
            Nenhuma sessão ainda
          </h3>
          <p className="text-stone-400 text-sm mb-5">
            Agende sua primeira sessão e comece sua jornada de autoconhecimento.
          </p>
          <Button asChild className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white">
            <Link href="/dashboard/agendar">Agendar agora</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
