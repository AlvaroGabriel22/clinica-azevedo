'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar, Filter, Search, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils/format'
import type { AppointmentStatus, Psychologist } from '@/lib/types'

const ALL_STATUSES: AppointmentStatus[] = [
  'agendado', 'confirmado', 'concluido', 'cancelado', 'faltou', 'reagendado',
]

interface AppointmentRow {
  id: string
  appointment_date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  modality: string
  notes: string | null
  patient_notes: string | null
  cancellation_reason: string | null
  patient: { id: string; full_name: string; email: string; phone: string | null } | null
  psychologist: { id: string; name: string; color: string; crp: string } | null
  plan: { name: string; session_duration_minutes: number } | null
}

interface Props {
  appointments: AppointmentRow[]
  psychologists: Psychologist[]
}

export function AdminAgenda({ appointments: initial, psychologists }: Props) {
  const router = useRouter()
  const [appointments, setAppointments] = useState(initial)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('todos')
  const [filterPsy, setFilterPsy] = useState<string>('todos')
  const [editAppt, setEditAppt] = useState<AppointmentRow | null>(null)
  const [newStatus, setNewStatus] = useState<AppointmentStatus>('agendado')
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = appointments.filter((a) => {
    const matchSearch =
      !search ||
      a.patient?.full_name.toLowerCase().includes(search.toLowerCase()) ||
      a.psychologist?.name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'todos' || a.status === filterStatus
    const matchPsy = filterPsy === 'todos' || a.psychologist?.id === filterPsy
    return matchSearch && matchStatus && matchPsy
  })

  async function handleSaveStatus() {
    if (!editAppt) return
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('appointments')
      .update({ status: newStatus, notes: adminNotes || editAppt.notes })
      .eq('id', editAppt.id)

    if (error) {
      toast.error('Erro ao atualizar sessão.')
    } else {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === editAppt.id ? { ...a, status: newStatus, notes: adminNotes || a.notes } : a
        )
      )
      toast.success('Sessão atualizada!')
      setEditAppt(null)
    }
    setSaving(false)
  }

  function openEdit(appt: AppointmentRow) {
    setEditAppt(appt)
    setNewStatus(appt.status)
    setAdminNotes(appt.notes ?? '')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800">Agenda</h1>
          <p className="text-stone-500 mt-1">Gerencie todas as sessões da clínica.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.refresh()}
          className="gap-2 border-stone-200"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </Button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Buscar paciente ou psicólogo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-stone-200 bg-stone-50 focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44 border-stone-200 bg-stone-50">
            <Filter className="w-4 h-4 mr-2 text-stone-400" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os status</SelectItem>
            {ALL_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterPsy} onValueChange={setFilterPsy}>
          <SelectTrigger className="w-52 border-stone-200 bg-stone-50">
            <SelectValue placeholder="Psicólogo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os psicólogos</SelectItem>
            {psychologists.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Nenhuma sessão encontrada com os filtros aplicados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-stone-400 border-b border-stone-100 bg-stone-50">
                  <th className="px-5 py-3 font-medium">Data/Hora</th>
                  <th className="px-5 py-3 font-medium">Paciente</th>
                  <th className="px-5 py-3 font-medium">Psicólogo</th>
                  <th className="px-5 py-3 font-medium">Plano</th>
                  <th className="px-5 py-3 font-medium">Modalidade</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-medium text-stone-800">
                        {format(parseISO(appt.appointment_date), 'dd/MM/yyyy', { locale: ptBR })}
                      </div>
                      <div className="text-xs text-stone-400">
                        {formatTime(appt.start_time)} – {formatTime(appt.end_time)}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-stone-800">{appt.patient?.full_name ?? '—'}</div>
                      <div className="text-xs text-stone-400">{appt.patient?.email ?? ''}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex-shrink-0"
                          style={{ backgroundColor: appt.psychologist?.color ?? '#6BAA8E' }}
                        />
                        <span className="text-stone-700">{appt.psychologist?.name ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-stone-500">{appt.plan?.name ?? '—'}</td>
                    <td className="px-5 py-3 capitalize text-stone-500">{appt.modality}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[appt.status]}`}>
                        {STATUS_LABELS[appt.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => openEdit(appt)}
                        className="text-xs text-[#6BAA8E] font-medium hover:underline"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de edição */}
      <Dialog open={!!editAppt} onOpenChange={(open) => !open && setEditAppt(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Editar sessão</DialogTitle>
          </DialogHeader>
          {editAppt && (
            <div className="space-y-4 py-2">
              <div className="bg-stone-50 rounded-xl p-4 text-sm space-y-1">
                <div><span className="text-stone-400">Paciente: </span><span className="font-medium text-stone-700">{editAppt.patient?.full_name}</span></div>
                <div><span className="text-stone-400">Psicólogo: </span><span className="font-medium text-stone-700">{editAppt.psychologist?.name}</span></div>
                <div><span className="text-stone-400">Data: </span><span className="font-medium text-stone-700">
                  {format(parseISO(editAppt.appointment_date), "dd/MM/yyyy", { locale: ptBR })} às {formatTime(editAppt.start_time)}
                </span></div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Novo status</label>
                <Select value={newStatus} onValueChange={(v) => setNewStatus(v as AppointmentStatus)}>
                  <SelectTrigger className="border-stone-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">
                  Observações do psicólogo <span className="text-stone-400 font-normal">(opcional)</span>
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  placeholder="Anotações internas sobre a sessão..."
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-[#6BAA8E] resize-none"
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditAppt(null)}>Cancelar</Button>
            <Button
              onClick={handleSaveStatus}
              disabled={saving}
              className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white"
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
