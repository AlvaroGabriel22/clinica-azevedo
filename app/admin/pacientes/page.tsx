import { createClient } from '@/lib/supabase/server'
import { AdminLayout } from '@/components/admin/admin-layout'
import { AdminPatients } from '@/components/admin/admin-patients'

export default async function AdminPacientesPage() {
  const supabase = await createClient()

  const { data: patients } = await supabase
    .from('patients')
    .select(`
      *,
      appointments:appointments(id, status, appointment_date)
    `)
    .order('created_at', { ascending: false })

  return (
    <AdminLayout>
      <AdminPatients patients={patients ?? []} />
    </AdminLayout>
  )
}
