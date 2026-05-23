'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Leaf, LayoutDashboard, Calendar, CalendarPlus, User, LogOut, Menu, X, ChevronRight,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Painel', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/agendar', label: 'Agendar Sessão', icon: CalendarPlus, exact: false },
  { href: '/dashboard/sessoes', label: 'Minhas Sessões', icon: Calendar, exact: false },
  { href: '/dashboard/perfil', label: 'Meu Perfil', icon: User, exact: false },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<{ full_name: string | null; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user)
      if (data.user) {
        const { data: p } = await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', data.user.id)
          .maybeSingle()
        setProfile(p)
      }
    })
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <div className="min-h-screen bg-[#F0F7F4] flex">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-30 w-64 bg-white border-r border-stone-200 flex flex-col transition-transform duration-300 md:translate-x-0 md:static md:flex ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-stone-100">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#6BAA8E] flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-serif font-bold text-stone-800 text-sm leading-tight">Clínica Azevedo</div>
              <div className="text-xs text-stone-400">Psicoterapia</div>
            </div>
          </Link>
        </div>

        {/* Perfil do usuário */}
        {profile && (
          <div className="px-5 py-4 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#6BAA8E]/10 flex items-center justify-center flex-shrink-0">
                <span className="text-[#6BAA8E] font-bold text-sm">
                  {profile.full_name?.[0]?.toUpperCase() ?? 'U'}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-stone-800 truncate">
                  {profile.full_name ?? 'Usuário'}
                </div>
                <div className="text-xs text-stone-400 capitalize">{profile.role === 'patient' ? 'Paciente' : profile.role}</div>
              </div>
            </div>
          </div>
        )}

        {/* Navegação */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  active
                    ? 'bg-[#6BAA8E] text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-800'
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
              </Link>
            )
          })}

          {profile?.role === 'psychologist' || profile?.role === 'admin' ? (
            <Link
              href="/admin"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-2 ${
                pathname.startsWith('/admin')
                  ? 'bg-[#6BAA8E] text-white shadow-sm'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Área Administrativa
            </Link>
          ) : null}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header mobile */}
        <header className="md:hidden bg-white border-b border-stone-200 px-4 h-14 flex items-center justify-between sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#6BAA8E]" />
            <span className="font-serif font-bold text-stone-800 text-sm">Clínica Azevedo</span>
          </div>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-5 sm:p-7 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
