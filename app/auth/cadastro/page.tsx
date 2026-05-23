'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Leaf, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  full_name: z.string().min(3, 'Nome completo obrigatório'),
  email: z.string().email('E-mail inválido'),
  phone: z.string().min(10, 'Telefone inválido').optional().or(z.literal('')),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

type FormData = z.infer<typeof schema>

export default function CadastroPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: {
          full_name: data.full_name,
          phone: data.phone ?? '',
          role: 'patient',
        },
      },
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }
    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F0F7F4] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-md p-8 max-w-md w-full text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-[#6BAA8E]/10 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-[#6BAA8E]" />
            </div>
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-800 mb-2">Conta criada!</h1>
          <p className="text-stone-500 mb-6 leading-relaxed">
            Enviamos um link de confirmação para o seu e-mail. Por favor, verifique sua caixa de entrada e confirme seu cadastro para acessar o sistema.
          </p>
          <Button asChild className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white w-full">
            <Link href="/auth/login">Ir para o login</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F0F7F4] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <Leaf className="w-6 h-6 text-[#6BAA8E]" />
          <span className="font-serif text-xl font-bold text-stone-800">Clínica Azevedo</span>
        </div>

        <h2 className="font-serif text-3xl font-bold text-stone-800 mb-2">Criar conta</h2>
        <p className="text-stone-500 mb-8">
          Já tem conta?{' '}
          <Link href="/auth/login" className="text-[#6BAA8E] font-medium hover:underline">
            Fazer login
          </Link>
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="full_name" className="text-stone-700 font-medium">Nome completo</Label>
            <Input
              id="full_name"
              placeholder="Seu nome completo"
              className="bg-white border-stone-200 h-11"
              {...register('full_name')}
            />
            {errors.full_name && <p className="text-sm text-red-500">{errors.full_name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-stone-700 font-medium">E-mail</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              className="bg-white border-stone-200 h-11"
              {...register('email')}
            />
            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-stone-700 font-medium">Telefone <span className="text-stone-400 font-normal">(opcional)</span></Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(11) 99999-9999"
              className="bg-white border-stone-200 h-11"
              {...register('phone')}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-stone-700 font-medium">Senha</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Mínimo 6 caracteres"
                className="bg-white border-stone-200 h-11 pr-10"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-stone-700 font-medium">Confirmar senha</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Repita a senha"
              className="bg-white border-stone-200 h-11"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-medium mt-2"
          >
            {loading ? 'Criando conta...' : 'Criar conta'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-400">
          Ao se cadastrar, você concorda com nossos termos de uso e política de privacidade.
        </p>
      </div>
    </div>
  )
}
