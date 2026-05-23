import { createClient } from '@/lib/supabase/server'
import { AdminLayout } from '@/components/admin/admin-layout'
import { AdminScreenings } from '@/components/admin/admin-screenings'

export default async function AdminTriagensPage() {
  const supabase = await createClient()

  const [screeningsRes, psychologistsRes, plansRes] = await Promise.all([
    supabase
      .from('screening_forms')
      .select(`
        *,
        preferred_psychologist:psychologists(name),
        plan:plans(name)
      `)
      .order('created_at', { ascending: false }),
    supabase.from('psychologists').select('id, name').eq('is_active', true),
    supabase.from('plans').select('id, name').eq('is_active', true),
  ])

  return (
    <AdminLayout>
      <AdminScreenings
        screenings={screeningsRes.data ?? []}
        psychologists={psychologistsRes.data ?? []}
        plans={plansRes.data ?? []}
      />
    </AdminLayout>
  )
}
