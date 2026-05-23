'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ClipboardList, Search, ChevronDown, ChevronUp, Phone, Mail, CheckCircle } from 'lucide-react'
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

const STATUS_LABELS: Record<string, string> = {
  pendente: 'Pendente',
  em_analise: 'Em análise',
  aprovado: 'Aprovado',
  agendado: 'Agendado',
  rejeitado: 'Rejeitado',
}

const STATUS_COLORS: Record<string, string> = {
  pendente: 'bg-orange-100 text-orange-700',
  em_analise: 'bg-blue-100 text-blue-700',
  aprovado: 'bg-emerald-100 text-emerald-700',
  agendado: 'bg-[#6BAA8E]/10 text-[#6BAA8E]',
  rejeitado: 'bg-red-100 text-red-600',
}

const URGENCY_COLORS: Record<string, string> = {
  baixa: 'bg-stone-100 text-stone-600',
  normal: 'bg-blue-100 text-blue-700',
  alta: 'bg-orange-100 text-orange-700',
  urgente: 'bg-red-100 text-red-700',
}

const URGENCY_LABELS: Record<string, string> = {
  baixa: 'Baixa', normal: 'Normal', alta: 'Alta', urgente: 'Urgente',
}

const SYMPTOM_LABELS: Record<string, string> = {
  ansiedade: 'Ansiedade',
  depressao: 'Depressão',
  estresse: 'Estresse',
  insonia: 'Insônia',
  panico: 'Síndrome do Pânico',
  trauma: 'Trauma',
  relacionamentos: 'Problemas de Relacionamento',
  autoestima: 'Autoestima',
  luto: 'Luto',
  burnout: 'Burnout',
}

interface ScreeningRow {
  id: string
  full_name: string
  email: string
  phone: string
  birth_date: string | null
  gender: string | null
  occupation: string | null
  main_complaint: string
  symptoms: string[] | null
  symptom_duration: string | null
  previous_therapy: boolean
  previous_therapy_details: string | null
  current_medications: boolean
  current_medications_details: string | null
  preferred_days: string[] | null
  preferred_time: string | null
  how_found_us: string | null
  urgency_level: string
  status: string
  notes: string | null
  created_at: string
  preferred_psychologist: { name: string } | null
  plan: { name: string } | null
}

interface Props {
  screenings: ScreeningRow[]
  psychologists: { id: string; name: string }[]
  plans: { id: string; name: string }[]
}

export function AdminScreenings({ screenings: initial, psychologists, plans }: Props) {
  const [screenings, setScreenings] = useState(initial)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('todos')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [adminNote, setAdminNote] = useState<Record<string, string>>({})

  const filtered = screenings.filter((s) => {
    const matchSearch =
      !search ||
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'todos' || s.status === filterStatus
    return matchSearch && matchStatus
  })

  async function handleUpdateStatus(id: string, newStatus: string, note?: string) {
    setUpdatingId(id)
    const supabase = createClient()
    const { error } = await supabase
      .from('screening_forms')
      .update({ status: newStatus, notes: note ?? null })
      .eq('id', id)

    if (error) {
      toast.error('Erro ao atualizar triagem.')
    } else {
      setScreenings((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus, notes: note ?? s.notes } : s))
      )
      toast.success('Triagem atualizada!')
    }
    setUpdatingId(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800">Triagens</h1>
        <p className="text-stone-500 mt-1">Analise e processe as solicitações de primeiro atendimento.</p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Buscar por nome ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-stone-200 bg-white focus:border-[#6BAA8E]"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44 border-stone-200 bg-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {Object.entries(STATUS_LABELS).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lista de triagens */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-16 text-center">
          <ClipboardList className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400 text-sm">Nenhuma triagem encontrada.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const isExpanded = expandedId === s.id
            return (
              <div key={s.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {/* Cabeçalho */}
                <div
                  className="p-5 flex items-start gap-4 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : s.id)}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#6BAA8E]/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#6BAA8E] font-bold text-sm">
                      {s.full_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-stone-800">{s.full_name}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${URGENCY_COLORS[s.urgency_level]}`}>
                        {URGENCY_LABELS[s.urgency_level]}
                      </span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[s.status]}`}>
                        {STATUS_LABELS[s.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-stone-400">
                        <Mail className="w-3 h-3" />{s.email}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-stone-400">
                        <Phone className="w-3 h-3" />{s.phone}
                      </span>
                    </div>
                    <p className="text-sm text-stone-500 mt-1 truncate">{s.main_complaint}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs text-stone-400">
                      {format(parseISO(s.created_at), "dd/MM/yyyy", { locale: ptBR })}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                  </div>
                </div>

                {/* Detalhes expandidos */}
                {isExpanded && (
                  <div className="border-t border-stone-100 p-5 space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5 text-sm">
                      {/* Dados pessoais */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide">Dados pessoais</h4>
                        {s.birth_date && <div className="text-stone-600">Nascimento: {format(parseISO(s.birth_date + 'T12:00:00'), 'dd/MM/yyyy', { locale: ptBR })}</div>}
                        {s.gender && <div className="text-stone-600 capitalize">Gênero: {s.gender.replace('_', ' ')}</div>}
                        {s.occupation && <div className="text-stone-600">Profissão: {s.occupation}</div>}
                        {s.how_found_us && <div className="text-stone-600">Como nos encontrou: {s.how_found_us}</div>}
                      </div>

                      {/* Preferências */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide">Preferências</h4>
                        {s.preferred_psychologist && <div className="text-stone-600">Psicólogo: {s.preferred_psychologist.name}</div>}
                        {s.plan && <div className="text-stone-600">Plano: {s.plan.name}</div>}
                        {s.preferred_days && s.preferred_days.length > 0 && (
                          <div className="text-stone-600">Dias: {s.preferred_days.join(', ')}</div>
                        )}
                        {s.preferred_time && <div className="text-stone-600">Horário: {s.preferred_time}</div>}
                      </div>
                    </div>

                    {/* Queixa principal */}
                    <div>
                      <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-2">Queixa principal</h4>
                      <p className="text-sm text-stone-700 bg-stone-50 rounded-xl p-4">{s.main_complaint}</p>
                    </div>

                    {/* Sintomas */}
                    {s.symptoms && s.symptoms.length > 0 && (
                      <div>
                        <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-2">Sintomas relatados</h4>
                        <div className="flex flex-wrap gap-2">
                          {s.symptoms.map((sym) => (
                            <span key={sym} className="text-xs bg-[#6BAA8E]/10 text-[#6BAA8E] px-2.5 py-1 rounded-full font-medium">
                              {SYMPTOM_LABELS[sym] ?? sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Histórico */}
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div className="bg-stone-50 rounded-xl p-4">
                        <div className="font-medium text-stone-700 mb-1">Terapia anterior</div>
                        <div className="text-stone-500">{s.previous_therapy ? 'Sim' : 'Não'}</div>
                        {s.previous_therapy_details && <div className="text-stone-500 mt-1 text-xs">{s.previous_therapy_details}</div>}
                      </div>
                      <div className="bg-stone-50 rounded-xl p-4">
                        <div className="font-medium text-stone-700 mb-1">Medicamentos</div>
                        <div className="text-stone-500">{s.current_medications ? 'Sim' : 'Não'}</div>
                        {s.current_medications_details && <div className="text-stone-500 mt-1 text-xs">{s.current_medications_details}</div>}
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="pt-2 border-t border-stone-100">
                      <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-3">Ação administrativa</h4>
                      <div className="space-y-3">
                        <textarea
                          value={adminNote[s.id] ?? s.notes ?? ''}
                          onChange={(e) => setAdminNote((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Observações internas sobre esta triagem..."
                          rows={2}
                          className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-[#6BAA8E] resize-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          {s.status === 'pendente' && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId === s.id}
                              onClick={() => handleUpdateStatus(s.id, 'em_analise', adminNote[s.id])}
                              className="border-blue-200 text-blue-600 hover:bg-blue-50"
                            >
                              Iniciar análise
                            </Button>
                          )}
                          {(s.status === 'pendente' || s.status === 'em_analise') && (
                            <Button
                              size="sm"
                              disabled={updatingId === s.id}
                              onClick={() => handleUpdateStatus(s.id, 'aprovado', adminNote[s.id])}
                              className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white gap-1.5"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Aprovar
                            </Button>
                          )}
                          {s.status !== 'rejeitado' && s.status !== 'agendado' && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId === s.id}
                              onClick={() => handleUpdateStatus(s.id, 'rejeitado', adminNote[s.id])}
                              className="border-red-200 text-red-500 hover:bg-red-50"
                            >
                              Rejeitar
                            </Button>
                          )}
                          {s.status === 'aprovado' && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId === s.id}
                              onClick={() => handleUpdateStatus(s.id, 'agendado', adminNote[s.id])}
                              className="border-[#6BAA8E]/30 text-[#6BAA8E]"
                            >
                              Marcar como agendado
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
