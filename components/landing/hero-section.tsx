import Link from 'next/link'
import { Calendar, ArrowRight, ShieldCheck, Heart, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Ambiente seguro e sigiloso' },
  { icon: Heart, label: 'Atendimento humanizado' },
  { icon: Clock, label: 'Horários flexíveis' },
]

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-[#E5F3EC] via-[#F2F5F8] to-[#FDEBF2]">
      {/* Elementos decorativos */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-[#6BAA8E]/15" />
        <div className="absolute bottom-20 left-5 w-48 h-48 rounded-full bg-[#E8B4C8]/25" />
        <div className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full bg-[#6BAA8E]/10" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 bg-white/80 text-[#4A6B58] text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-[#6BAA8E]/25 shadow-sm backdrop-blur-sm">
            <Calendar className="w-3.5 h-3.5 text-[#6BAA8E]" />
            Agendamento online disponível
          </span>

          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-stone-800 leading-tight mb-6 text-balance">
            Cuide da sua{' '}
            <span className="text-[#5A9678]">saúde mental</span>{' '}
            com quem entende de{' '}
            <span className="text-[#C8899E]">você</span>
          </h1>

          <p className="text-stone-600 text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl text-pretty">
            Na Clínica Azevedo, oferecemos psicoterapia individual com profissionais especializados em um espaço acolhedor, seguro e totalmente personalizado para a sua jornada.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-14">
            <Button
              asChild
              size="lg"
              className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-semibold h-13 px-8 text-base shadow-md shadow-[#6BAA8E]/25"
            >
              <Link href="/triagem">
                Agendar primeira consulta
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#C8899E]/50 text-[#8B5A6E] hover:bg-[#FDF0F5] h-13 px-8 text-base"
            >
              <Link href="/#planos">Ver planos e valores</Link>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-6">
            {TRUST_ITEMS.map((item) => (
              <div key={item.label} className="flex items-center gap-2.5 text-stone-600">
                <item.icon className="w-4 h-4 text-[#6BAA8E] flex-shrink-0" />
                <span className="text-sm">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Onda decorativa na base */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 80L1440 80L1440 30C1200 80 960 0 720 30C480 60 240 0 0 30L0 80Z" fill="#F0F7F4" />
        </svg>
      </div>
    </section>
  )
}
