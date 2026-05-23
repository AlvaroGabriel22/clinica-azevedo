import { Suspense } from 'react'
import { LoginForm } from './login-form'

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F0F7F4] flex items-center justify-center">
          <p className="text-stone-500">Carregando...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
