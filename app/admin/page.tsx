import { createClient } from '@/lib/supabase/server'
import { AdminLayout } from '@/components/admin/admin-layout'
import { AdminDashboard } from '@/components/admin/admin-dashboard'

export default async function AdminPage() {
  const supabase = await createClient()

  const today = new Date().toISOString().split('T')[0]
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split('T')[0]

  const [appointmentsRes, patientsRes, screeningsRes, todayRes] = await Promise.all([
    supabase
      .from('appointments')
      .select(`
        *,
        patient:patients(full_name, email),
        psychologist:psychologists(name, color),
        plan:plans(name)
      `)
      .gte('appointment_date', startOfMonth)
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true }),
    supabase
      .from('patients')
      .select('id, full_name, email, created_at, is_active')
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('screening_forms')
      .select('id, full_name, status, created_at, urgency_level')
      .in('status', ['pendente', 'em_analise'])
      .order('created_at', { ascending: false }),
    supabase
      .from('appointments')
      .select('id, status, start_time, patient:patients(full_name), psychologist:psychologists(name, color)')
      .eq('appointment_date', today)
      .order('start_time', { ascending: true }),
  ])

  return (
    <AdminLayout>
      <AdminDashboard
        appointments={appointmentsRes.data ?? []}
        patients={patientsRes.data ?? []}
        pendingScreenings={screeningsRes.data ?? []}
        todayAppointments={todayRes.data ?? []}
      />
    </AdminLayout>
  )
}
