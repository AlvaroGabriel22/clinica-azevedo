import { Brain, Sprout, Users, Award } from 'lucide-react'

const STATS = [
  { icon: Users, value: '+200', label: 'Pacientes atendidos' },
  { icon: Award, value: '+10', label: 'Anos de experiência' },
  { icon: Brain, value: '2', label: 'Psicólogos especializados' },
  { icon: Sprout, value: '98%', label: 'Taxa de satisfação' },
]

export function AboutSection() {
  return (
    <section id="sobre" className="py-20 bg-[#F0F7F4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Texto */}
          <div>
            <span className="text-[#6BAA8E] font-semibold text-sm uppercase tracking-wider">
              Sobre a clínica
            </span>
            <h2 className="font-serif text-4xl font-bold text-stone-800 mt-3 mb-6 leading-tight text-balance">
              Um espaço criado para o seu bem-estar
            </h2>
            <div className="space-y-4 text-stone-600 leading-relaxed">
              <p>
                A Clínica de Psicoterapia Azevedo nasceu do desejo de oferecer cuidado emocional de qualidade em um ambiente acolhedor e profissional. Acreditamos que cada pessoa tem sua própria história e merece um atendimento personalizado.
              </p>
              <p>
                Nossa equipe é formada por psicólogos com registro no CRP, formação sólida e comprometimento genuíno com o bem-estar dos pacientes. Utilizamos abordagens baseadas em evidências, adaptadas às necessidades individuais de cada um.
              </p>
              <p>
                Seja para enfrentar ansiedade, depressão, questões relacionais ou simplesmente para se conhecer melhor, estamos aqui para caminhar junto com você.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-5">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-xl bg-[#6BAA8E]/10 flex items-center justify-center mb-4">
                  <stat.icon className="w-5 h-5 text-[#6BAA8E]" />
                </div>
                <div className="font-serif text-3xl font-bold text-stone-800 mb-1">{stat.value}</div>
                <div className="text-sm text-stone-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
