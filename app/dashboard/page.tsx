import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { PatientDashboard } from '@/components/dashboard/patient-dashboard'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login?redirect=/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  // Admin/psicólogos vão direto para a área admin
  if (profile?.role === 'admin' || profile?.role === 'psychologist') {
    redirect('/admin')
  }

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('profile_id', user.id)
    .maybeSingle()

  if (!patient) redirect('/dashboard/cadastro')

  const { data: appointments } = await supabase
    .from('appointments')
    .select(`
      *,
      psychologist:psychologists(name, crp, color),
      plan:plans(name)
    `)
    .eq('patient_id', patient.id)
    .order('appointment_date', { ascending: false })
    .order('start_time', { ascending: false })

  return (
    <DashboardLayout>
      <PatientDashboard
        patient={patient}
        appointments={appointments ?? []}
        profile={profile}
      />
    </DashboardLayout>
  )
}
