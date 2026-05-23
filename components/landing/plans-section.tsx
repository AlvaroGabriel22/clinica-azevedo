import Link from 'next/link'
import { Check, Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils/format'
import type { Plan } from '@/lib/types'

export async function PlansSection() {
  const supabase = await createClient()
  const { data: plans } = await supabase
    .from('plans')
    .select('*')
    .eq('is_active', true)
    .order('price_cents')

  return (
    <section id="planos" className="py-20 bg-[#F0F7F4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-[#6BAA8E] font-semibold text-sm uppercase tracking-wider">
            Valores e planos
          </span>
          <h2 className="font-serif text-4xl font-bold text-stone-800 mt-3 mb-4 text-balance">
            Encontre o plano ideal para você
          </h2>
          <p className="text-stone-500 max-w-xl mx-auto text-pretty">
            Investir na sua saúde mental é uma das melhores decisões que você pode tomar. Escolha o plano que se encaixa na sua rotina.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {(plans as Plan[])?.map((plan, index) => {
            const isPopular = index === 1
            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-7 flex flex-col border transition-shadow hover:shadow-lg ${
                  isPopular
                    ? 'bg-gradient-to-br from-[#6FA98A] to-[#C98DA3] border-[#6FA98A] shadow-md relative'
                    : 'bg-white border-stone-200'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-[#FAD6E3] text-[#7A5564] text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" />
                      Mais escolhido
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3
                    className={`font-serif text-xl font-bold mb-2 ${
                      isPopular ? 'text-white' : 'text-stone-800'
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <p className={`text-sm leading-relaxed ${isPopular ? 'text-white/80' : 'text-stone-500'}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-6">
                  <div className={`font-serif text-4xl font-bold ${isPopular ? 'text-white' : 'text-stone-800'}`}>
                    {formatPrice(plan.price_cents)}
                  </div>
                  <div className={`text-sm mt-1 ${isPopular ? 'text-white/70' : 'text-stone-400'}`}>
                    {plan.sessions_per_month
                      ? `${plan.sessions_per_month} sessões/mês • ${plan.session_duration_minutes} min cada`
                      : `por sessão • ${plan.session_duration_minutes} min`}
                  </div>
                </div>

                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features?.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          isPopular ? 'text-[#E8F5EE]' : 'text-[#6BAA8E]'
                        }`}
                      />
                      <span className={`text-sm ${isPopular ? 'text-white/90' : 'text-stone-600'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={
                    isPopular
                      ? 'bg-white text-[#5A9678] hover:bg-stone-50 font-semibold'
                      : 'bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-semibold'
                  }
                >
                  <Link href="/triagem">Começar agora</Link>
                </Button>
              </div>
            )
          })}
        </div>

        <p className="text-center text-stone-400 text-sm mt-8">
          Todos os planos incluem sessões de 50 minutos com profissional habilitado.
          <Link href="/triagem" className="text-[#6BAA8E] ml-1 hover:underline">
            Fale conosco para mais informações.
          </Link>
        </p>
      </div>
    </section>
  )
}
