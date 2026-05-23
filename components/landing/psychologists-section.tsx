import { createClient } from '@/lib/supabase/server'
import { BadgeCheck } from 'lucide-react'
import type { Psychologist } from '@/lib/types'

export async function PsychologistsSection() {
  const supabase = await createClient()
  const { data: psychologists } = await supabase
    .from('psychologists')
    .select('*')
    .eq('is_active', true)
    .order('created_at')

  return (
    <section id="psicologos" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-[#6BAA8E] font-semibold text-sm uppercase tracking-wider">
            Nossa equipe
          </span>
          <h2 className="font-serif text-4xl font-bold text-stone-800 mt-3 mb-4 text-balance">
            Conheça nossos psicólogos
          </h2>
          <p className="text-stone-500 max-w-xl mx-auto text-pretty">
            Profissionais qualificados, com registro no CRP e dedicação genuína ao seu bem-estar.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {(psychologists as Psychologist[])?.map((psy) => (
            <div
              key={psy.id}
              className="bg-[#F0F7F4] rounded-2xl p-8 border border-stone-200 hover:shadow-md transition-shadow"
            >
              {/* Avatar placeholder */}
              <div className="flex items-start gap-5 mb-6">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 text-white text-2xl font-serif font-bold"
                  style={{ backgroundColor: psy.color }}
                >
                  {psy.name.split(' ').slice(-1)[0][0]}
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-800 mb-0.5">{psy.name}</h3>
                  <div className="flex items-center gap-1.5 text-[#6BAA8E] text-sm font-medium">
                    <BadgeCheck className="w-4 h-4" />
                    {psy.crp}
                  </div>
                </div>
              </div>

              <p className="text-stone-600 leading-relaxed mb-5 text-sm">{psy.bio}</p>

              {psy.specialties && psy.specialties.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {psy.specialties.map((spec) => (
                    <span
                      key={spec}
                      className="bg-[#6BAA8E]/10 text-[#6BAA8E] text-xs font-medium px-3 py-1 rounded-full"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
