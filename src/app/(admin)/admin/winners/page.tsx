import { createServiceClient } from '@/lib/supabase/service'
import { WinnerVerifier } from '@/components/admin/WinnerVerifier'

export default async function AdminWinnersPage() {
  const service = createServiceClient()

  const { data: winners } = await service
    .from('winners')
    .select('*, users(full_name, email), draws(month_year)')
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Winners</h1>
        <p className="text-slate-400 mt-1">
          Review proof submissions and mark payouts as complete.
        </p>
      </div>
      <WinnerVerifier initialWinners={winners ?? []} />
    </div>
  )
}