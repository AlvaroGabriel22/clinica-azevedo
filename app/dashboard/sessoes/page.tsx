import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { SessionsList } from '@/components/dashboard/sessions-list'

export default async function SessoesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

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
      psychologist:psychologists(id, name, crp, color),
      plan:plans(name, session_duration_minutes),
      reminders:appointment_reminders(id, reminder_type, scheduled_for, status)
    `)
    .eq('patient_id', patient.id)
    .order('appointment_date', { ascending: false })
    .order('start_time', { ascending: false })

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800 mb-2">Minhas Sessões</h1>
          <p className="text-stone-500">Gerencie seus agendamentos, reagende ou cancele sessões.</p>
        </div>
        <SessionsList appointments={appointments ?? []} patientId={patient.id} />
      </div>
    </DashboardLayout>
  )
}
