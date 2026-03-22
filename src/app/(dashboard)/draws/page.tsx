import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [drawsRes, entriesRes] = await Promise.all([
    supabase
      .from('draws')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false }),
    supabase
      .from('draw_entries')
      .select('draw_id, match_count, score_snapshot')
      .eq('user_id', user.id),
  ])

  const draws = drawsRes.data as {
    id: string
    month_year: string
    draw_type: string
    drawn_numbers: number[] | null
    jackpot_amount: number
    jackpot_rolled_over: boolean
    status: string
  }[] | null

  const myEntries = entriesRes.data as {
    draw_id: string
    match_count: number | null
    score_snapshot: number[]
  }[] | null

  const entryMap = new Map(myEntries?.map(e => [e.draw_id, e]) ?? [])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Monthly draws</h1>
        <p className="text-slate-400 mt-1">
          Results for all published draws. Your scores are automatically entered each month.
        </p>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: '5-number match', prize: '40% of pool', color: 'amber', note: 'Jackpot — rolls over if unclaimed' },
          { label: '4-number match', prize: '35% of pool', color: 'blue', note: 'Split equally among winners' },
          { label: '3-number match', prize: '25% of pool', color: 'emerald', note: 'Split equally among winners' },
        ].map(tier => (
          <div
            key={tier.label}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4"
          >
            <p className="text-white text-sm font-medium">{tier.label}</p>
            <p className={`text-lg font-bold mt-1 ${
              tier.color === 'amber' ? 'text-amber-400' :
              tier.color === 'blue' ? 'text-blue-400' : 'text-emerald-400'
            }`}>
              {tier.prize}
            </p>
            <p className="text-slate-500 text-xs mt-1">{tier.note}</p>
          </div>
        ))}
      </div>

      {/* Draws list */}
      {!draws || draws.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 text-2xl">
            ◈
          </div>
          <p className="text-slate-400">No draws published yet</p>
          <p className="text-slate-600 text-sm mt-1">
            Check back after the monthly draw is run
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {draws.map(draw => {
            const myEntry = entryMap.get(draw.id)
            const matchCount = myEntry?.match_count ?? 0
            const didWin = matchCount >= 3
            const jackpotRolled = draw.jackpot_rolled_over

            return (
              <div
                key={draw.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
              >
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="text-white font-semibold text-lg">
                      {draw.month_year}
                    </h2>
                    <p className="text-slate-500 text-sm mt-0.5 capitalize">
                      {draw.draw_type} draw
                      {jackpotRolled && ' · Jackpot rolled over'}
                    </p>
                  </div>
                  {myEntry ? (
                    <span className={`text-xs px-3 py-1 rounded-full border ${
                      didWin
                        ? 'bg-emerald-900/50 text-emerald-400 border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {didWin ? `${matchCount} matches — winner!` : myEntry ? `${matchCount} matches` : 'Not entered'}
                    </span>
                  ) : (
                    <span className="text-xs px-3 py-1 rounded-full border bg-slate-800 text-slate-500 border-slate-700">
                      Not entered
                    </span>
                  )}
                </div>

                {/* Drawn numbers */}
                <div className="mb-5">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-3">
                    Drawn numbers
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {draw.drawn_numbers?.map((n: number) => {
                      const isMatch = myEntry?.score_snapshot?.includes(n)
                      return (
                        <div
                          key={n}
                          className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm border ${
                            isMatch
                              ? 'bg-emerald-900/60 border-emerald-600 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-300'
                          }`}
                        >
                          {n}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* My scores for this draw */}
                {myEntry && (
                  <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50">
                    <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                      Your scores in this draw
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {myEntry.score_snapshot.map((score: number, i: number) => {
                        const isMatch = draw.drawn_numbers?.includes(score)
                        return (
                          <span
                            key={i}
                            className={`text-sm font-semibold px-3 py-1 rounded-full ${
                              isMatch
                                ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                                : 'bg-slate-700 text-slate-400'
                            }`}
                          >
                            {score}
                          </span>
                        )
                      })}
                    </div>
                    {didWin && (
                      <p className="text-emerald-400 text-sm mt-3 font-medium">
                        You won this draw! Check your winnings page for payout details.
                      </p>
                    )}
                  </div>
                )}

                {/* Jackpot info */}
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Jackpot pool</span>
                  <span className="text-amber-400 font-semibold">
                    £{Number(draw.jackpot_amount).toFixed(2)}
                    {jackpotRolled && ' → rolled to next month'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}