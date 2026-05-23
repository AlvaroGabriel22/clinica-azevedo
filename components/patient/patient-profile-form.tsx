'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { User, Phone, Mail, Lock, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Profile, Patient } from '@/lib/types'

interface Props {
  profile: Profile | null
  patient: Patient | null
  userEmail: string
}

export function PatientProfileForm({ profile, patient, userEmail }: Props) {
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? patient?.phone ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)

  async function handleSaveProfile() {
    if (!fullName.trim()) {
      toast.error('O nome é obrigatório.')
      return
    }
    setLoadingProfile(true)
    const supabase = createClient()

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', profile?.id ?? '')

    if (patient) {
      await supabase
        .from('patients')
        .update({ full_name: fullName, phone })
        .eq('id', patient.id)
    }

    if (profileError) {
      toast.error('Erro ao salvar perfil.')
    } else {
      toast.success('Perfil atualizado com sucesso!')
    }
    setLoadingProfile(false)
  }

  async function handleChangePassword() {
    if (!newPassword || newPassword.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('As senhas não coincidem.')
      return
    }
    setLoadingPassword(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      toast.error('Erro ao alterar senha. Verifique sua senha atual.')
    } else {
      toast.success('Senha alterada com sucesso!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
    setLoadingPassword(false)
  }

  return (
    <div className="space-y-6">
      {/* Card: Informações pessoais */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#6BAA8E]/10 flex items-center justify-center">
            <User className="w-5 h-5 text-[#6BAA8E]" />
          </div>
          <div>
            <h2 className="font-semibold text-stone-800">Informações pessoais</h2>
            <p className="text-sm text-stone-400">Seus dados de identificação</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-stone-700 font-medium">Nome completo</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Seu nome completo"
                className="pl-10 border-stone-200 bg-stone-50 focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-stone-700 font-medium">E-mail</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                id="email"
                value={userEmail}
                disabled
                className="pl-10 border-stone-200 bg-stone-100 text-stone-500 cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-stone-400">O e-mail não pode ser alterado.</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-stone-700 font-medium">
              Telefone <span className="text-stone-400 font-normal">(opcional)</span>
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="pl-10 border-stone-200 bg-stone-50 focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
              />
            </div>
          </div>

          {patient && (
            <div className="pt-3 border-t border-stone-100 grid sm:grid-cols-2 gap-3 text-sm">
              {patient.birth_date && (
                <div>
                  <span className="text-stone-400">Data de nascimento: </span>
                  <span className="text-stone-700 font-medium">
                    {new Date(patient.birth_date + 'T12:00:00').toLocaleDateString('pt-BR')}
                  </span>
                </div>
              )}
              {patient.gender && (
                <div>
                  <span className="text-stone-400">Gênero: </span>
                  <span className="text-stone-700 font-medium capitalize">
                    {patient.gender.replace('_', ' ')}
                  </span>
                </div>
              )}
              {patient.occupation && (
                <div>
                  <span className="text-stone-400">Profissão: </span>
                  <span className="text-stone-700 font-medium">{patient.occupation}</span>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={handleSaveProfile}
            disabled={loadingProfile}
            className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {loadingProfile ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </div>

      {/* Card: Segurança */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <Lock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="font-semibold text-stone-800">Segurança</h2>
            <p className="text-sm text-stone-400">Altere sua senha de acesso</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-stone-700 font-medium">Nova senha</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="border-stone-200 bg-stone-50 focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-stone-700 font-medium">Confirmar nova senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a nova senha"
              className="border-stone-200 bg-stone-50 focus:border-[#6BAA8E] focus:ring-[#6BAA8E]/20"
            />
          </div>

          <Button
            onClick={handleChangePassword}
            disabled={loadingPassword || !newPassword || !confirmPassword}
            variant="outline"
            className="border-stone-200"
          >
            <Lock className="w-4 h-4 mr-2" />
            {loadingPassword ? 'Alterando...' : 'Alterar senha'}
          </Button>
        </div>
      </div>
    </div>
  )
}
