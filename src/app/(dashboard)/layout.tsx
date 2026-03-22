import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogoutButton } from '@/components/layout/LogoutButton'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, role')
    .eq('id', user.id)
    .single() as { data: { full_name: string | null, role: 'user' | 'admin' } | null }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('status, plan_type, current_period_end')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .maybeSingle() as { data: { status: string, plan_type: string, current_period_end: string | null } | null }

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: '▦' },
    { href: '/scores', label: 'My Scores', icon: '◎' },
    { href: '/charity', label: 'My Charity', icon: '♡' },
    { href: '/draws', label: 'Draws', icon: '◈' },
    { href: '/winnings', label: 'Winnings', icon: '◆' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed h-full">
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              G
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Golf for Good</p>
              <p className="text-slate-500 text-xs">Member portal</p>
            </div>
          </div>
        </div>

        {/* Subscription badge */}
        <div className="px-4 py-3 border-b border-slate-800">
          {subscription ? (
            <div className="bg-emerald-950/50 border border-emerald-800 rounded-lg px-3 py-2">
              <p className="text-emerald-400 text-xs font-medium">
                Active — {subscription.plan_type === 'monthly' ? 'Monthly' : 'Yearly'}
              </p>
              <p className="text-slate-500 text-xs mt-0.5">
                Renews {new Date(subscription.current_period_end!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          ) : (
            <Link href="/subscribe">
              <div className="bg-amber-950/50 border border-amber-800 rounded-lg px-3 py-2 hover:border-amber-600 transition-colors">
                <p className="text-amber-400 text-xs font-medium">No active subscription</p>
                <p className="text-slate-500 text-xs mt-0.5">Click to subscribe →</p>
              </div>
            </Link>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-sm group"
            >
              <span className="text-base group-hover:text-emerald-400 transition-colors">
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}

          {profile?.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-purple-400 hover:text-purple-300 hover:bg-purple-950/30 transition-colors text-sm mt-4 border border-purple-900/50"
            >
              <span className="text-base">⚙</span>
              Admin panel
            </Link>
          )}
        </nav>

        {/* User + logout */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white font-medium">
              {profile?.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {profile?.full_name || 'Golfer'}
              </p>
              <p className="text-slate-500 text-xs truncate">{user.email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen">
        {children}
      </main>
    </div>
  )
}