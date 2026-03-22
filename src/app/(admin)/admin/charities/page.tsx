import { createServiceClient } from '@/lib/supabase/service'
import { CharityManager } from '@/components/admin/CharityManager'

export default async function AdminCharitiesPage() {
  const service = createServiceClient()
  const { data: charities } = await service
    .from('charities')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Charities</h1>
        <p className="text-slate-400 mt-1">
          Add and manage charities that subscribers can support.
        </p>
      </div>
      <CharityManager initialCharities={charities ?? []} />
    </div>
  )
}