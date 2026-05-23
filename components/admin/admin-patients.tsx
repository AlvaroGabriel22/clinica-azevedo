'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Users, Search, Phone, Mail, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { Patient } from '@/lib/types'

interface PatientWithAppointments extends Patient {
  appointments: { id: string; status: string; appointment_date: string }[]
}

interface Props {
  patients: PatientWithAppointments[]
}

export function AdminPatients({ patients }: Props) {
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = patients.filter(
    (p) =>
      !search ||
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      (p.phone ?? '').includes(search)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800">Pacientes</h1>
        <p className="text-stone-500 mt-1">
          {patients.length} paciente{patients.length !== 1 ? 's' : ''} cadastrado{patients.length !== 1 ? 's' : ''}.
        </p>
      </div>

      {/* Busca */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <Input
          placeholder="Buscar por nome, e-mail ou telefone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 border-stone-200 bg-white focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
        />
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-16 text-center">
          <Users className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400 text-sm">Nenhum paciente encontrado.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((patient) => {
            const isExpanded = expandedId === patient.id
            const totalSessions = patient.appointments.length
            const concluded = patient.appointments.filter((a) => a.status === 'concluido').length
            const upcoming = patient.appointments.filter(
              (a) => a.status === 'agendado' || a.status === 'confirmado'
            ).length

            return (
              <div
                key={patient.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden"
              >
                <div
                  className="p-5 flex items-center gap-4 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : patient.id)}
                >
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-full bg-[#6BAA8E]/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#6BAA8E] font-bold text-sm">
                      {patient.full_name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-stone-800">{patient.full_name}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        patient.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-500'
                      }`}>
                        {patient.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-0.5 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-stone-400">
                        <Mail className="w-3 h-3" />
                        {patient.email}
                      </span>
                      {patient.phone && (
                        <span className="flex items-center gap-1 text-xs text-stone-400">
                          <Phone className="w-3 h-3" />
                          {patient.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex items-center gap-6 text-center">
                    <div>
                      <div className="font-serif text-xl font-bold text-stone-800">{totalSessions}</div>
                      <div className="text-xs text-stone-400">sessões</div>
                    </div>
                    <div>
                      <div className="font-serif text-xl font-bold text-emerald-600">{concluded}</div>
                      <div className="text-xs text-stone-400">concluídas</div>
                    </div>
                    <div>
                      <div className="font-serif text-xl font-bold text-blue-600">{upcoming}</div>
                      <div className="text-xs text-stone-400">futuras</div>
                    </div>
                  </div>

                  <button className="p-1 text-stone-400 flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {/* Detalhes expandidos */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-stone-100 pt-4 grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide">Dados pessoais</h4>
                      {patient.birth_date && (
                        <div className="flex items-center gap-2 text-stone-600">
                          <Calendar className="w-3.5 h-3.5 text-stone-400" />
                          Nascimento: {format(parseISO(patient.birth_date + 'T12:00:00'), 'dd/MM/yyyy', { locale: ptBR })}
                        </div>
                      )}
                      {patient.gender && (
                        <div className="text-stone-600 capitalize">
                          Gênero: {patient.gender.replace('_', ' ')}
                        </div>
                      )}
                      {patient.occupation && (
                        <div className="text-stone-600">Profissão: {patient.occupation}</div>
                      )}
                      {patient.how_found_us && (
                        <div className="text-stone-600">Como nos encontrou: {patient.how_found_us}</div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wide">Contato de emergência</h4>
                      {patient.emergency_contact_name ? (
                        <>
                          <div className="text-stone-600">{patient.emergency_contact_name}</div>
                          {patient.emergency_contact_phone && (
                            <div className="text-stone-600">{patient.emergency_contact_phone}</div>
                          )}
                        </>
                      ) : (
                        <div className="text-stone-400 italic">Não informado</div>
                      )}
                      <div className="pt-2 text-xs text-stone-400">
                        Cadastrado em {format(parseISO(patient.created_at), "dd/MM/yyyy", { locale: ptBR })}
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
