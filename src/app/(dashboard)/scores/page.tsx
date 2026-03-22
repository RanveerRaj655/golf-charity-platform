import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ScoreManager } from '@/components/dashboard/ScoreManager'

export default async function ScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: scores } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_on', { ascending: false })

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">My Scores</h1>
        <p className="text-slate-400 mt-1">
          Enter your Stableford scores. Only your latest 5 are kept — the oldest is replaced automatically.
        </p>
      </div>
      <ScoreManager initialScores={scores ?? []} userId={user.id} />
    </div>
  )
}