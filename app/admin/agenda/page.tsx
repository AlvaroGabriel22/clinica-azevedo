import { createClient } from '@/lib/supabase/server'
import { AdminLayout } from '@/components/admin/admin-layout'
import { AdminAgenda } from '@/components/admin/admin-agenda'

export default async function AdminAgendaPage() {
  const supabase = await createClient()

  const [appointmentsRes, psychologistsRes] = await Promise.all([
    supabase
      .from('appointments')
      .select(`
        *,
        patient:patients(id, full_name, email, phone),
        psychologist:psychologists(id, name, color, crp),
        plan:plans(name, session_duration_minutes)
      `)
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: true })
      .limit(200),
    supabase
      .from('psychologists')
      .select('*')
      .eq('is_active', true)
      .order('name'),
  ])

  return (
    <AdminLayout>
      <AdminAgenda
        appointments={appointmentsRes.data ?? []}
        psychologists={psychologistsRes.data ?? []}
      />
    </AdminLayout>
  )
}
