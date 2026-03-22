import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    profileRes,
    subscriptionRes,
    scoresRes,
    charitySelectionRes,
    recentDrawRes,
    winningsRes,
  ] = await Promise.all([
    supabase.from('users').select('full_name').eq('id', user.id).single(),
    supabase.from('subscriptions').select('*').eq('user_id', user.id).eq('status', 'active').maybeSingle(),
    supabase.from('scores').select('*').eq('user_id', user.id).order('played_on', { ascending: false }).limit(5),
    supabase.from('charity_selections').select('contribution_percent, charities(name)').eq('user_id', user.id).maybeSingle(),
    supabase.from('draws').select('*').eq('status', 'published').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('winners').select('*').eq('user_id', user.id),
  ])

  const profile = profileRes.data as { full_name: string | null } | null
  const subscription = subscriptionRes.data as { plan_type: string; current_period_end: string | null; status: string } | null
  const scores = scoresRes.data as { id: string; stableford_score: number; played_on: string }[] | null
  const charitySelection = charitySelectionRes.data as { contribution_percent: number; charities: { name: string } | null } | null
  const recentDraw = recentDrawRes.data as { month_year: string } | null
  const winnings = winningsRes.data as { id: string; prize_amount: number }[] | null

  const totalWon = winnings?.reduce((sum, w) => sum + Number(w.prize_amount), 0) ?? 0

  const charityName = (() => {
    if (!charitySelection?.charities) return null
    const c = charitySelection.charities
    if (Array.isArray(c)) return (c[0] as any)?.name ?? null
    return (c as { name: string }).name
  })()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">
          {greeting}, {profile?.full_name?.split(' ')[0] ?? 'Golfer'}
        </h1>
        <p className="text-slate-400 mt-1">Here&apos;s your activity at a glance.</p>
      </div>

      {!subscription && (
        <div className="mb-6 bg-amber-950/40 border border-amber-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-amber-300 font-medium text-sm">No active subscription</p>
            <p className="text-slate-400 text-sm mt-0.5">Subscribe to enter draws and support charity</p>
          </div>
          <Link
            href="/subscribe"
            className="bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Subscribe now
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Subscription"
          value={subscription ? (subscription.plan_type === 'monthly' ? 'Monthly' : 'Yearly') : 'Inactive'}
          sub={
            subscription?.current_period_end
              ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
              : 'Not subscribed'
          }
          accent={subscription ? 'emerald' : 'red'}
        />
        <StatCard
          label="Scores entered"
          value={`${scores?.length ?? 0} / 5`}
          sub={scores?.[0] ? `Last: ${scores[0].stableford_score} pts` : 'No scores yet'}
          accent="blue"
        />
        <StatCard
          label="Supporting"
          value={charityName ?? 'Not selected'}
          sub={charitySelection ? `${charitySelection.contribution_percent}% of subscription` : 'Choose a charity'}
          accent="purple"
        />
        <StatCard
          label="Total won"
          value={`£${totalWon.toFixed(2)}`}
          sub={`${winnings?.length ?? 0} prize${winnings?.length !== 1 ? 's' : ''} won`}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-medium">Recent scores</h2>
            <Link href="/scores" className="text-emerald-400 text-sm hover:text-emerald-300">
              Manage →
            </Link>
          </div>
          {scores && scores.length > 0 ? (
            <div className="space-y-2">
              {scores.map((score, i) => (
                <div key={score.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs text-slate-400">
                      {i + 1}
                    </div>
                    <span className="text-slate-400 text-sm">
                      {new Date(score.played_on).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold">{score.stableford_score}</span>
                    <span className="text-slate-500 text-xs">pts</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">No scores entered yet</p>
              <Link href="/scores" className="text-emerald-400 text-sm mt-2 inline-block hover:text-emerald-300">
                Enter your first score →
              </Link>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-medium mb-4">Quick actions</h2>
          <div className="space-y-3">
            <QuickAction
              href="/scores"
              title="Enter a score"
              description="Add your latest Stableford round"
              icon="◎"
              color="emerald"
            />
            <QuickAction
              href="/charity"
              title={charityName ? 'Change charity' : 'Choose a charity'}
              description={charityName ? `Currently: ${charityName}` : 'Pick who benefits from your sub'}
              icon="♡"
              color="purple"
            />
            <QuickAction
              href="/draws"
              title="View draws"
              description={recentDraw ? `Latest: ${recentDraw.month_year}` : 'No draws published yet'}
              icon="◈"
              color="blue"
            />
            <QuickAction
              href="/winnings"
              title="My winnings"
              description={totalWon > 0 ? `£${totalWon.toFixed(2)} total won` : 'No winnings yet'}
              icon="◆"
              color="amber"
            />
          </div>
        </div>

      </div>
    </div>
  )
}

function StatCard({
  label, value, sub, accent
}: {
  label: string
  value: string
  sub: string
  accent: 'emerald' | 'blue' | 'purple' | 'amber' | 'red'
}) {
  const colors: Record<string, string> = {
    emerald: 'border-emerald-800/50 bg-emerald-950/20',
    blue: 'border-blue-800/50 bg-blue-950/20',
    purple: 'border-purple-800/50 bg-purple-950/20',
    amber: 'border-amber-800/50 bg-amber-950/20',
    red: 'border-red-800/50 bg-red-950/20',
  }
  const textColors: Record<string, string> = {
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
  }

  return (
    <div className={`border rounded-xl p-5 ${colors[accent]}`}>
      <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-xl font-semibold truncate ${textColors[accent]}`}>{value}</p>
      <p className="text-slate-500 text-xs mt-1 truncate">{sub}</p>
    </div>
  )
}

function QuickAction({
  href, title, description, icon, color
}: {
  href: string
  title: string
  description: string
  icon: string
  color: 'emerald' | 'purple' | 'blue' | 'amber'
}) {
  const iconColors: Record<string, string> = {
    emerald: 'text-emerald-400 bg-emerald-950/50',
    purple: 'text-purple-400 bg-purple-950/50',
    blue: 'text-blue-400 bg-blue-950/50',
    amber: 'text-amber-400 bg-amber-950/50',
  }

  return (
    <Link href={href}>
      <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-800 transition-colors group">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-base ${iconColors[color]}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium group-hover:text-emerald-400 transition-colors">{title}</p>
          <p className="text-slate-500 text-xs truncate">{description}</p>
        </div>
        <span className="text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
      </div>
    </Link>
  )
}