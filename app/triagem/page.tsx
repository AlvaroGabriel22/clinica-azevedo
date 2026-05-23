import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { ScreeningFormClient } from '@/components/screening/screening-form-client'

export default async function TriagemPage() {
  const supabase = await createClient()

  const [psychologistsRes, plansRes] = await Promise.all([
    supabase.from('psychologists').select('id, name, crp, specialties, color').eq('is_active', true),
    supabase.from('plans').select('id, name, price_cents, sessions_per_month').eq('is_active', true).order('price_cents'),
  ])

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F0F7F4] pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="text-[#6BAA8E] font-semibold text-sm uppercase tracking-wider">
              Triagem inicial
            </span>
            <h1 className="font-serif text-4xl font-bold text-stone-800 mt-3 mb-4 text-balance">
              Vamos começar sua jornada
            </h1>
            <p className="text-stone-500 max-w-xl mx-auto text-pretty">
              Preencha o formulário abaixo para que nossa equipe possa entender melhor suas necessidades e encontrar o atendimento ideal para você. É rápido, gratuito e sigiloso.
            </p>
          </div>

          <ScreeningFormClient
            psychologists={psychologistsRes.data ?? []}
            plans={plansRes.data ?? []}
          />
        </div>
      </main>
      <Footer />
    </>
  )
}
