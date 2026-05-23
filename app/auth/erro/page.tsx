import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AuthErroPage() {
  return (
    <div className="min-h-screen bg-[#F0F7F4] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-md p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <h1 className="font-serif text-2xl font-bold text-stone-800 mb-2">
          Ocorreu um erro
        </h1>
        <p className="text-stone-500 mb-6 leading-relaxed">
          Não foi possível autenticar. O link pode ter expirado ou já foi utilizado.
        </p>
        <Button asChild className="bg-[#6BAA8E] hover:bg-[#5A9678] text-white w-full">
          <Link href="/auth/login">Voltar ao login</Link>
        </Button>
      </div>
    </div>
  )
}
