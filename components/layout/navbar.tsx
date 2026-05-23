'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Leaf, Menu, X, User, LogOut, Calendar, LayoutDashboard } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { User as SupabaseUser } from '@supabase/supabase-js'

const NAV_LINKS = [
  { href: '/#sobre', label: 'Sobre' },
  { href: '/#psicologos', label: 'Psicólogos' },
  { href: '/#planos', label: 'Planos' },
  { href: '/triagem', label: 'Primeira Consulta' },
]

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const isLanding = pathname === '/'

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || !isLanding
          ? 'bg-white/95 backdrop-blur-sm border-b border-stone-200 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full bg-[#6BAA8E] flex items-center justify-center group-hover:bg-[#5A9678] transition-colors">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span
            className={`font-serif font-bold text-lg leading-none transition-colors ${
              scrolled || !isLanding ? 'text-stone-800' : 'text-stone-800'
            }`}
          >
            Clínica Azevedo
          </span>
        </Link>

        {/* Links desktop */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#6BAA8E] ${
                scrolled || !isLanding ? 'text-stone-600' : 'text-stone-600'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Ações */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#6BAA8E] text-[#6BAA8E] hover:bg-[#6BAA8E] hover:text-white gap-2"
                >
                  <User className="w-4 h-4" />
                  Minha Conta
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="gap-2 cursor-pointer">
                    <LayoutDashboard className="w-4 h-4" />
                    Painel
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/agendar" className="gap-2 cursor-pointer">
                    <Calendar className="w-4 h-4" />
                    Agendar Sessão
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="gap-2 text-red-600 cursor-pointer">
                  <LogOut className="w-4 h-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                asChild
                className={`font-medium ${scrolled || !isLanding ? 'text-stone-600 hover:text-[#6BAA8E]' : 'text-stone-600 hover:text-[#6BAA8E] hover:bg-[#6BAA8E]/10'}`}
              >
                <Link href="/auth/login">Entrar</Link>
              </Button>
              <Button
                size="sm"
                asChild
                className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white font-medium"
              >
                <Link href="/triagem">Agendar Consulta</Link>
              </Button>
            </>
          )}
        </div>

        {/* Menu mobile */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`md:hidden p-2 rounded-lg transition-colors ${
            scrolled || !isLanding ? 'text-stone-700' : 'text-stone-700'
          }`}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Menu mobile expandido */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-stone-200 px-4 pb-4 pt-2 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-stone-600 hover:bg-[#6BAA8E]/10 hover:text-[#6BAA8E] font-medium text-sm"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
            {user ? (
              <>
                <Button asChild variant="outline" className="w-full border-[#6BAA8E] text-[#6BAA8E]">
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Meu Painel</Link>
                </Button>
                <Button onClick={handleLogout} variant="ghost" className="w-full text-red-600">
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/auth/login" onClick={() => setMenuOpen(false)}>Entrar</Link>
                </Button>
                <Button asChild className="w-full bg-[#6BAA8E] hover:bg-[#5A9678] text-white">
                  <Link href="/triagem" onClick={() => setMenuOpen(false)}>Agendar Consulta</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
