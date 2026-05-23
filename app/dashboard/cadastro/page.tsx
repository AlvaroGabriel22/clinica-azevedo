import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PatientRegistrationForm } from '@/components/patient/patient-registration-form'
import { DashboardLayout } from '@/components/layout/dashboard-layout'

export default async function CadastroPacientePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  // Verifica se já tem cadastro de paciente
  const { data: existing } = await supabase
    .from('patients')
    .select('id')
    .eq('profile_id', user.id)
    .maybeSingle()

  if (existing) redirect('/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800 mb-2">Complete seu cadastro</h1>
          <p className="text-stone-500">
            Para agendar sessões precisamos de algumas informações complementares sobre você.
          </p>
        </div>
        <PatientRegistrationForm
          userId={user.id}
          defaultName={profile?.full_name ?? ''}
          defaultEmail={user.email ?? ''}
          defaultPhone={profile?.phone ?? ''}
        />
      </div>
    </DashboardLayout>
  )
}
