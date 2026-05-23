import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { PatientProfileForm } from '@/components/patient/patient-profile-form'

export default async function PerfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('profile_id', user.id)
    .maybeSingle()

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800 mb-2">Meu Perfil</h1>
          <p className="text-stone-500">Mantenha seus dados atualizados para uma melhor experiência.</p>
        </div>
        <PatientProfileForm profile={profile} patient={patient} userEmail={user.email ?? ''} />
      </div>
    </DashboardLayout>
  )
}
