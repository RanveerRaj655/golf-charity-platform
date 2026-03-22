import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Winner } from '@/types'

export default async function WinningsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: winnings } = await supabase
    .from('winners')
    .select('*, draws(month_year, drawn_numbers)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false }) as { data: (Winner & { draws: any })[] | null }

  const totalWon = winnings?.reduce((sum, w) => sum + Number(w.prize_amount), 0) ?? 0
  const totalPaid = winnings?.filter(w => w.payout_status === 'paid')
    .reduce((sum, w) => sum + Number(w.prize_amount), 0) ?? 0
  const totalPending = totalWon - totalPaid

  const matchLabels: Record<string, string> = {
    '5_match': '5-number match',
    '4_match': '4-number match',
    '3_match': '3-number match',
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">My winnings</h1>
        <p className="text-slate-400 mt-1">
          Your prize history and payout status.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Total won</p>
          <p className="text-2xl font-bold text-emerald-400">£{totalWon.toFixed(2)}</p>
          <p className="text-slate-500 text-xs mt-1">
            {winnings?.length ?? 0} prize{winnings?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Paid out</p>
          <p className="text-2xl font-bold text-white">£{totalPaid.toFixed(2)}</p>
          <p className="text-slate-500 text-xs mt-1">Received</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Pending</p>
          <p className="text-2xl font-bold text-amber-400">£{totalPending.toFixed(2)}</p>
          <p className="text-slate-500 text-xs mt-1">Awaiting payout</p>
        </div>
      </div>

      {/* Winnings list */}
      {!winnings || winnings.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 text-2xl">
            ◆
          </div>
          <p className="text-slate-400">No winnings yet</p>
          <p className="text-slate-600 text-sm mt-1">
            Keep entering your scores — you could win next month
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {winnings.map(winning => {
            const draw = winning.draws as any
            return (
              <div
                key={winning.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-white font-semibold">
                        {draw?.month_year ?? 'Unknown draw'}
                      </h3>
                      <span className="text-xs bg-purple-900/50 border border-purple-800 text-purple-300 px-2 py-0.5 rounded-full">
                        {matchLabels[winning.match_type] ?? winning.match_type}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm">
                      Won on {new Date(winning.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                  <p className="text-emerald-400 text-2xl font-bold">
                    £{Number(winning.prize_amount).toFixed(2)}
                  </p>
                </div>

                {/* Status row */}
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-xs">Verification:</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${winning.verification_status === 'approved'
                        ? 'bg-emerald-900/50 text-emerald-400 border-emerald-800'
                        : winning.verification_status === 'rejected'
                          ? 'bg-red-900/50 text-red-400 border-red-800'
                          : 'bg-amber-900/50 text-amber-400 border-amber-800'
                      }`}>
                      {winning.verification_status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-xs">Payout:</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${winning.payout_status === 'paid'
                        ? 'bg-emerald-900/50 text-emerald-400 border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                      {winning.payout_status}
                    </span>
                  </div>
                </div>

                {/* Proof upload prompt */}
                {winning.verification_status === 'pending' && !winning.proof_url && (
                  <div className="mt-4 p-4 bg-amber-950/20 border border-amber-900/50 rounded-lg">
                    <p className="text-amber-400 text-sm font-medium">Action required</p>
                    <p className="text-slate-400 text-sm mt-1">
                      Please contact support with a screenshot of your scores from the
                      golf platform to verify your win and receive your payout.
                    </p>
                  </div>
                )}

                {winning.verification_status === 'approved' && winning.payout_status === 'pending' && (
                  <div className="mt-4 p-4 bg-blue-950/20 border border-blue-900/50 rounded-lg">
                    <p className="text-blue-400 text-sm font-medium">Payout in progress</p>
                    <p className="text-slate-400 text-sm mt-1">
                      Your win has been verified. Payment will be processed within 3–5 business days.
                    </p>
                  </div>
                )}

                {winning.payout_status === 'paid' && (
                  <div className="mt-4 p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-lg">
                    <p className="text-emerald-400 text-sm font-medium">
                      Paid — congratulations!
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}