'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  full_name: z.string().min(3, 'Nome completo obrigatório'),
  email: z.string().email('E-mail inválido'),
  phone: z.string().min(10, 'Telefone inválido').optional().or(z.literal('')),
  birth_date: z.string().optional(),
  gender: z.string().optional(),
  occupation: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  how_found_us: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  userId: string
  defaultName: string
  defaultEmail: string
  defaultPhone: string
}

export function PatientRegistrationForm({ userId, defaultName, defaultEmail, defaultPhone }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: defaultName,
      email: defaultEmail,
      phone: defaultPhone,
    },
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase.from('patients').insert({
      profile_id: userId,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone || null,
      birth_date: data.birth_date || null,
      gender: data.gender || null,
      occupation: data.occupation || null,
      emergency_contact_name: data.emergency_contact_name || null,
      emergency_contact_phone: data.emergency_contact_phone || null,
      how_found_us: data.how_found_us || null,
    })

    if (error) {
      toast.error('Erro ao salvar cadastro. Tente novamente.')
      setLoading(false)
      return
    }

    // Atualiza o perfil também
    await supabase
      .from('profiles')
      .update({ full_name: data.full_name, phone: data.phone || null })
      .eq('id', userId)

    toast.success('Cadastro realizado com sucesso!')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-7 sm:p-9 space-y-6">
        {/* Dados pessoais */}
        <div>
          <h3 className="font-semibold text-stone-800 mb-4">Dados pessoais</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label className="text-stone-700 font-medium">Nome completo *</Label>
              <Input className="bg-[#F0F7F4] border-stone-200 h-11" {...register('full_name')} />
              {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-stone-700 font-medium">E-mail *</Label>
              <Input type="email" className="bg-[#F0F7F4] border-stone-200 h-11" readOnly {...register('email')} />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-stone-700 font-medium">Telefone / WhatsApp</Label>
              <Input type="tel" placeholder="(11) 99999-9999" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('phone')} />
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
              <Label className="text-stone-700 font-medium">Profissão</Label>
              <Input placeholder="Ex.: Analista de sistemas" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('occupation')} />
            </div>
          </div>
        </div>

        {/* Contato de emergência */}
        <div className="border-t border-stone-100 pt-5">
          <h3 className="font-semibold text-stone-800 mb-1">Contato de emergência</h3>
          <p className="text-stone-400 text-sm mb-4">Opcional, mas recomendado.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-stone-700 font-medium">Nome</Label>
              <Input placeholder="Nome do contato" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('emergency_contact_name')} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-stone-700 font-medium">Telefone</Label>
              <Input type="tel" placeholder="(11) 99999-9999" className="bg-[#F0F7F4] border-stone-200 h-11" {...register('emergency_contact_phone')} />
            </div>
          </div>
        </div>

        {/* Como conheceu */}
        <div className="border-t border-stone-100 pt-5 space-y-1.5">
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

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-medium"
        >
          {loading ? 'Salvando...' : 'Salvar e continuar'}
        </Button>
      </div>
    </form>
  )
}
