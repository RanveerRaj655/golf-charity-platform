import { createServiceClient } from '@/lib/supabase/service'
import { DrawRunner } from '@/components/admin/DrawRunner'

export default async function AdminDrawsPage() {
  const service = createServiceClient()

  const { data: draws } = await service
    .from('draws')
    .select('*')
    .order('created_at', { ascending: false })

  const { count: activeSubscribers } = await service
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active')

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Draw engine</h1>
        <p className="text-slate-400 mt-1">
          Create, simulate, and publish monthly draws. Always simulate before publishing.
        </p>
      </div>
      <DrawRunner
        initialDraws={draws ?? []}
        activeSubscribers={activeSubscribers ?? 0}
      />
    </div>
  )
}