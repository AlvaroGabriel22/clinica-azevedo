import Link from 'next/link'
import { Leaf, Phone, Mail, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-stone-800 text-stone-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Marca */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#6BAA8E] flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-serif font-bold text-white text-lg">Clínica Azevedo</span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
              Cuidando da sua saúde mental com acolhimento, ética e profissionalismo. Um espaço seguro para a sua transformação.
            </p>
            <div className="mt-5 space-y-2">
              <div className="flex items-center gap-2 text-sm text-stone-400">
                <Phone className="w-3.5 h-3.5 text-[#6BAA8E]" />
                <span>(11) 3000-0000</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-stone-400">
                <Mail className="w-3.5 h-3.5 text-[#6BAA8E]" />
                <span>contato@clinicaazevedo.com.br</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-stone-400">
                <MapPin className="w-3.5 h-3.5 text-[#6BAA8E]" />
                <span>São Paulo, SP</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Navegação</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/#sobre', label: 'Sobre a clínica' },
                { href: '/#psicologos', label: 'Psicólogos' },
                { href: '/#planos', label: 'Planos e valores' },
                { href: '/triagem', label: 'Triagem inicial' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-400 hover:text-[#6BAA8E] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Pacientes */}
          <div>
            <h4 className="font-semibold text-white mb-4">Pacientes</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/auth/login', label: 'Fazer login' },
                { href: '/auth/cadastro', label: 'Criar conta' },
                { href: '/dashboard', label: 'Meu painel' },
                { href: '/dashboard/agendar', label: 'Agendar sessão' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-400 hover:text-[#6BAA8E] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-700 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-stone-500 text-xs">
            © {new Date().getFullYear()} Clínica de Psicoterapia Azevedo. Todos os direitos reservados.
          </p>
          <p className="text-stone-600 text-xs">
            CRP Psicólogos registrados no Conselho Regional de Psicologia
          </p>
        </div>
      </div>
    </footer>
  )
}
