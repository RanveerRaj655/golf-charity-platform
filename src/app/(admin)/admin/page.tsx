import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export default async function AdminPage() {
  const service = createServiceClient()

  const [
    { count: totalUsers },
    { count: activeSubscriptions },
    { data: recentWinners },
    { data: prizePool },
    { data: pendingVerifications },
  ] = await Promise.all([
    service.from('users').select('*', { count: 'exact', head: true }),
    service.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    service.from('winners').select('*, users(full_name, email)').order('created_at', { ascending: false }).limit(5),
    service.from('prize_pool_contributions').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    service.from('winners').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
  ])

  const stats = [
    { label: 'Total users', value: totalUsers ?? 0, accent: 'blue' },
    { label: 'Active subscribers', value: activeSubscriptions ?? 0, accent: 'emerald' },
    { label: 'Total prize pool', value: prizePool ? `£${Number((prizePool as any).total_pool).toFixed(2)}` : '£0.00', accent: 'amber' },
    { label: 'Pending verifications', value: pendingVerifications ?? 0, accent: 'red' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Admin overview</h1>
        <p className="text-slate-400 mt-1">Platform health at a glance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-white font-medium mb-4">Recent winners</h2>
        {recentWinners && recentWinners.length > 0 ? (
          <div className="space-y-3">
            {recentWinners.map((winner: any) => (
              <div key={winner.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <p className="text-white text-sm">{winner.users?.full_name ?? winner.users?.email ?? 'Unknown'}</p>
                  <p className="text-slate-500 text-xs">{winner.match_type.replace('_', ' ')} · {new Date(winner.created_at).toLocaleDateString('en-GB')}</p>
                </div>
                <div className="text-right">
                  <p className="text-emerald-400 font-semibold">£{Number(winner.prize_amount).toFixed(2)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    winner.verification_status === 'approved' ? 'bg-emerald-900/50 text-emerald-400' :
                    winner.verification_status === 'rejected' ? 'bg-red-900/50 text-red-400' :
                    'bg-amber-900/50 text-amber-400'
                  }`}>
                    {winner.verification_status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-sm text-center py-8">No winners yet</p>
        )}
      </div>
    </div>
  )
}