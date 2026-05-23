'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, parseISO, isAfter, startOfDay, differenceInHours } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Calendar, Clock, MapPin, RefreshCw, X, Bell, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils/format'
import type { Appointment } from '@/lib/types'

type AppointmentWithJoins = Appointment & {
  psychologist: { id: string; name: string; crp: string; color: string }
  plan: { name: string; session_duration_minutes: number } | null
  reminders: { id: string; reminder_type: string; scheduled_for: string; status: string }[]
}

interface Props {
  appointments: AppointmentWithJoins[]
  patientId: string
}

export function SessionsList({ appointments: initial, patientId }: Props) {
  const router = useRouter()
  const [appointments, setAppointments] = useState(initial)
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelLoading, setCancelLoading] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'todos' | 'futuros' | 'passados'>('todos')

  const today = startOfDay(new Date())

  const filtered = appointments.filter((a) => {
    if (filter === 'futuros') return isAfter(parseISO(a.appointment_date), today) && a.status !== 'cancelado'
    if (filter === 'passados') return !isAfter(parseISO(a.appointment_date), today) || a.status === 'cancelado'
    return true
  })

  async function handleCancel() {
    if (!cancelId) return
    setCancelLoading(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('appointments')
      .update({
        status: 'cancelado',
        cancellation_reason: cancelReason || null,
      })
      .eq('id', cancelId)

    if (error) {
      toast.error('Erro ao cancelar. Tente novamente.')
    } else {
      setAppointments((prev) =>
        prev.map((a) => (a.id === cancelId ? { ...a, status: 'cancelado', cancellation_reason: cancelReason } : a))
      )
      toast.success('Sessão cancelada com sucesso.')
      setCancelId(null)
      setCancelReason('')
    }
    setCancelLoading(false)
  }

  function canCancel(appt: AppointmentWithJoins) {
    if (appt.status !== 'agendado' && appt.status !== 'confirmado') return false
    const apptDateTime = parseISO(`${appt.appointment_date}T${appt.start_time}`)
    return differenceInHours(apptDateTime, new Date()) >= 24
  }

  function canReschedule(appt: AppointmentWithJoins) {
    return appt.status === 'agendado' || appt.status === 'confirmado'
  }

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
        <Calendar className="w-12 h-12 text-stone-300 mx-auto mb-4" />
        <h3 className="font-serif text-xl font-bold text-stone-700 mb-2">Nenhuma sessão encontrada</h3>
        <p className="text-stone-400 text-sm mb-6">Você ainda não tem sessões agendadas.</p>
        <Button asChild className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white">
          <a href="/dashboard/agendar">Agendar primeira sessão</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="flex gap-2 bg-white rounded-xl border border-stone-200 p-1.5 w-fit">
        {(['todos', 'futuros', 'passados'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
              filter === f
                ? 'bg-[#6BAA8E] text-white shadow-sm'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {f === 'todos' ? 'Todos' : f === 'futuros' ? 'Futuros' : 'Passados'}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {filtered.map((appt) => {
          const isPast = !isAfter(parseISO(appt.appointment_date), today)
          const isExpanded = expandedId === appt.id

          return (
            <div
              key={appt.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden transition-shadow hover:shadow-sm"
            >
              {/* Cabeçalho */}
              <div className="p-5 flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-serif font-bold text-lg flex-shrink-0"
                  style={{ backgroundColor: appt.psychologist.color }}
                >
                  {format(parseISO(appt.appointment_date), 'dd')}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-stone-800 text-sm">{appt.psychologist.name}</h3>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-stone-400 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(parseISO(appt.appointment_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(appt.start_time)} – {formatTime(appt.end_time)}
                        </span>
                        <span className="flex items-center gap-1 capitalize">
                          <MapPin className="w-3 h-3" />
                          {appt.modality}
                        </span>
                      </div>
                      {appt.plan && (
                        <p className="text-xs text-stone-400 mt-0.5">{appt.plan.name}</p>
                      )}
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_COLORS[appt.status]}`}>
                      {STATUS_LABELS[appt.status]}
                    </span>
                  </div>

                  {/* Ações */}
                  {!isPast && (
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {canReschedule(appt) && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs border-stone-200 gap-1.5"
                          onClick={() => router.push(`/dashboard/agendar?reagendar=${appt.id}`)}
                        >
                          <RefreshCw className="w-3 h-3" />
                          Reagendar
                        </Button>
                      )}
                      {canCancel(appt) ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs border-red-200 text-red-500 hover:bg-red-50 gap-1.5"
                          onClick={() => setCancelId(appt.id)}
                        >
                          <X className="w-3 h-3" />
                          Cancelar
                        </Button>
                      ) : appt.status === 'agendado' || appt.status === 'confirmado' ? (
                        <div className="flex items-center gap-1 text-xs text-orange-500">
                          <AlertCircle className="w-3 h-3" />
                          Cancelamento indisponível (menos de 24h)
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setExpandedId(isExpanded ? null : appt.id)}
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors flex-shrink-0"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Detalhes expandidos */}
              {isExpanded && (
                <div className="px-5 pb-5 border-t border-stone-100 pt-4 space-y-3">
                  {appt.patient_notes && (
                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-1">Suas observações:</p>
                      <p className="text-sm text-stone-600 bg-stone-50 rounded-lg p-3">{appt.patient_notes}</p>
                    </div>
                  )}
                  {appt.cancellation_reason && (
                    <div>
                      <p className="text-xs font-medium text-red-400 mb-1">Motivo do cancelamento:</p>
                      <p className="text-sm text-stone-600 bg-red-50 rounded-lg p-3">{appt.cancellation_reason}</p>
                    </div>
                  )}
                  {appt.reminders && appt.reminders.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-2 flex items-center gap-1">
                        <Bell className="w-3 h-3" />
                        Lembretes
                      </p>
                      {appt.reminders.map((r) => (
                        <div key={r.id} className="text-xs text-stone-500 flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${r.status === 'enviado' ? 'bg-green-400' : 'bg-stone-300'}`} />
                          {r.reminder_type} •{' '}
                          {format(parseISO(r.scheduled_for), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })} •{' '}
                          {r.status === 'enviado' ? 'Enviado' : r.status === 'pendente' ? 'Pendente' : 'Falhou'}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Modal de cancelamento */}
      <Dialog open={!!cancelId} onOpenChange={(open) => !open && setCancelId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Cancelar sessão</DialogTitle>
            <DialogDescription>
              Esta ação não pode ser desfeita. Por favor, informe o motivo do cancelamento.
            </DialogDescription>
          </DialogHeader>
          <div className="py-3">
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Motivo do cancelamento (opcional)..."
              rows={3}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-[#6BAA8E] resize-none"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCancelId(null)}>
              Voltar
            </Button>
            <Button
              onClick={handleCancel}
              disabled={cancelLoading}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {cancelLoading ? 'Cancelando...' : 'Confirmar cancelamento'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
