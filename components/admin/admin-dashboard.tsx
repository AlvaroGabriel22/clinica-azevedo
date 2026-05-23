'use client'

import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Calendar,
  Users,
  ClipboardList,
  Clock,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Circle,
} from 'lucide-react'
import { formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils/format'

interface TodayAppointment {
  id: string
  status: string
  start_time: string
  patient: { full_name: string } | null
  psychologist: { name: string; color: string } | null
}

interface PendingScreening {
  id: string
  full_name: string
  status: string
  created_at: string
  urgency_level: string
}

interface PatientSummary {
  id: string
  full_name: string
  email: string
  created_at: string
  is_active: boolean
}

interface Props {
  appointments: any[]
  patients: PatientSummary[]
  pendingScreenings: PendingScreening[]
  todayAppointments: TodayAppointment[]
}

const URGENCY_COLORS: Record<string, string> = {
  baixa: 'bg-stone-100 text-stone-600',
  normal: 'bg-blue-100 text-blue-700',
  alta: 'bg-orange-100 text-orange-700',
  urgente: 'bg-red-100 text-red-700',
}

const URGENCY_LABELS: Record<string, string> = {
  baixa: 'Baixa',
  normal: 'Normal',
  alta: 'Alta',
  urgente: 'Urgente',
}

export function AdminDashboard({ appointments, patients, pendingScreenings, todayAppointments }: Props) {
  const totalMonth = appointments.length
  const concluded = appointments.filter((a) => a.status === 'concluido').length
  const cancelled = appointments.filter((a) => a.status === 'cancelado').length
  const scheduled = appointments.filter(
    (a) => a.status === 'agendado' || a.status === 'confirmado'
  ).length

  return (
    <div className="space-y-7">
      {/* Cabeçalho */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800">Painel Administrativo</h1>
        <p className="text-stone-500 mt-1">
          Visão geral da clínica — {format(new Date(), "MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Sessões este mês',
            value: totalMonth,
            sub: `${scheduled} agendadas`,
            icon: Calendar,
            color: 'text-[#6BAA8E] bg-[#6BAA8E]/10',
          },
          {
            label: 'Pacientes ativos',
            value: patients.length,
            sub: 'cadastrados',
            icon: Users,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Sessões concluídas',
            value: concluded,
            sub: `${cancelled} canceladas`,
            icon: CheckCircle2,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Triagens pendentes',
            value: pendingScreenings.length,
            sub: 'aguardando análise',
            icon: ClipboardList,
            color: pendingScreenings.length > 0 ? 'text-orange-600 bg-orange-50' : 'text-stone-400 bg-stone-100',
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

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sessões de hoje */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-lg font-bold text-stone-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#6BAA8E]" />
              Agenda de Hoje
            </h2>
            <Link
              href="/admin/agenda"
              className="text-sm text-[#6BAA8E] font-medium hover:underline flex items-center gap-1"
            >
              Ver agenda <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="text-center py-8 text-stone-400">
              <Circle className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nenhuma sessão agendada para hoje.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: appt.psychologist?.color ?? '#6BAA8E' }}
                  >
                    {formatTime(appt.start_time)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-stone-800 truncate">
                      {appt.patient?.full_name ?? 'Paciente'}
                    </div>
                    <div className="text-xs text-stone-400">
                      {appt.psychologist?.name ?? 'Psicólogo'} • {formatTime(appt.start_time)}
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_COLORS[appt.status as keyof typeof STATUS_COLORS]}`}>
                    {STATUS_LABELS[appt.status as keyof typeof STATUS_LABELS]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Triagens pendentes */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-lg font-bold text-stone-800 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#6BAA8E]" />
              Triagens Pendentes
            </h2>
            <Link
              href="/admin/triagens"
              className="text-sm text-[#6BAA8E] font-medium hover:underline flex items-center gap-1"
            >
              Ver todas <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingScreenings.length === 0 ? (
            <div className="text-center py-8 text-stone-400">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nenhuma triagem pendente.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingScreenings.slice(0, 6).map((s) => (
                <Link
                  key={s.id}
                  href={`/admin/triagens/${s.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-stone-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-stone-800 truncate">{s.full_name}</div>
                    <div className="text-xs text-stone-400">
                      {format(parseISO(s.created_at), "dd/MM/yyyy", { locale: ptBR })}
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${URGENCY_COLORS[s.urgency_level]}`}>
                    {URGENCY_LABELS[s.urgency_level]}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Últimos pacientes */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-lg font-bold text-stone-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#6BAA8E]" />
            Pacientes Recentes
          </h2>
          <Link
            href="/admin/pacientes"
            className="text-sm text-[#6BAA8E] font-medium hover:underline flex items-center gap-1"
          >
            Ver todos <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-stone-400 border-b border-stone-100">
                <th className="pb-3 font-medium">Nome</th>
                <th className="pb-3 font-medium">E-mail</th>
                <th className="pb-3 font-medium">Cadastrado em</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {patients.slice(0, 8).map((p) => (
                <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                  <td className="py-3 font-medium text-stone-800">{p.full_name}</td>
                  <td className="py-3 text-stone-500">{p.email}</td>
                  <td className="py-3 text-stone-400">
                    {format(parseISO(p.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                  </td>
                  <td className="py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-500'
                    }`}>
                      {p.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
