import type { Metadata, Viewport } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Clínica de Psicoterapia Azevedo',
  description:
    'Agende sua sessão de psicoterapia com profissionais qualificados. Cuidando da sua saúde mental com acolhimento e dedicação.',
  keywords: ['psicoterapia', 'psicólogo', 'terapia', 'saúde mental', 'agendamento'],
  authors: [{ name: 'Clínica Azevedo' }],
}

export const viewport: Viewport = {
  themeColor: '#6BAA8E',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} ${playfair.variable} bg-[#F0F7F4]`}>
      <body className="font-sans antialiased text-stone-800 min-h-screen">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
