import Link from 'next/link'
import { ClipboardList, CalendarCheck, MessageSquare, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const STEPS = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Preencha a triagem',
    description:
      'Responda algumas perguntas sobre como você está se sentindo. É rápido, sigiloso e nos ajuda a entender sua situação.',
  },
  {
    icon: CalendarCheck,
    step: '02',
    title: 'Escolha seu horário',
    description:
      'Nossa equipe analisará seu formulário e entrará em contato para agendar a primeira sessão no horário mais conveniente.',
  },
  {
    icon: MessageSquare,
    step: '03',
    title: 'Inicie sua jornada',
    description:
      'Conecte-se com seu psicólogo presencialmente ou online. Sua saúde mental começa a ser cuidada de verdade.',
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-[#6BAA8E] font-semibold text-sm uppercase tracking-wider">
            Como funciona
          </span>
          <h2 className="font-serif text-4xl font-bold text-stone-800 mt-3 mb-4 text-balance">
            Simples, acolhedor e transparente
          </h2>
          <p className="text-stone-500 max-w-xl mx-auto text-pretty">
            Começar sua jornada de autoconhecimento é mais fácil do que parece. Veja como funciona nosso processo.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {STEPS.map((step, i) => (
            <div key={step.step} className="relative">
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-8 left-full w-full h-px bg-stone-200 z-0 -translate-x-4" />
              )}
              <div className="relative z-10 bg-[#F0F7F4] rounded-2xl p-7 border border-stone-200 hover:shadow-md transition-shadow h-full">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#6BAA8E]/10 flex items-center justify-center flex-shrink-0">
                    <step.icon className="w-5 h-5 text-[#6BAA8E]" />
                  </div>
                  <span className="font-serif text-4xl font-bold text-stone-200 leading-none mt-0.5">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-stone-800 mb-2">{step.title}</h3>
                <p className="text-stone-500 text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button asChild size="lg" className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-semibold px-8">
            <Link href="/triagem">
              Fazer triagem gratuita
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
