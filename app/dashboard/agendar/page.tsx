import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ScheduleForm } from '@/components/scheduling/schedule-form'
import { DashboardLayout } from '@/components/layout/dashboard-layout'

export default async function AgendarPage({
  searchParams,
}: {
  searchParams: Promise<{ reagendar?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  if (!user) redirect('/auth/login?redirect=/dashboard/agendar')

  // Busca dados necessários em paralelo
  const [psychologistsRes, plansRes, patientRes] = await Promise.all([
    supabase.from('psychologists').select('*').eq('is_active', true).order('name'),
    supabase.from('plans').select('*').eq('is_active', true).order('price_cents'),
    supabase.from('patients').select('*').eq('profile_id', user.id).maybeSingle(),
  ])

  if (!patientRes.data) {
    redirect('/dashboard/cadastro')
  }

  const isRescheduling = !!params.reagendar

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800 mb-2">
            {isRescheduling ? 'Reagendar Sessão' : 'Agendar Sessão'}
          </h1>
          <p className="text-stone-500">
            {isRescheduling
              ? 'Escolha uma nova data e horário para sua sessão.'
              : 'Escolha o psicólogo, o plano e o melhor horário para você.'}
          </p>
        </div>
        <ScheduleForm
          psychologists={psychologistsRes.data ?? []}
          plans={plansRes.data ?? []}
          patient={patientRes.data}
          rescheduleAppointmentId={params.reagendar}
        />
      </div>
    </DashboardLayout>
  )
}
