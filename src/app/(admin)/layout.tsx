import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogoutButton } from '@/components/layout/LogoutButton'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Use service client to bypass RLS — direct DB check, no JWT dependency
  const service = createServiceClient()
const { data: profile } = await service
  .from('users')
  .select('role, full_name')
  .eq('id', user.id)
  .single() as { data: { role: string; full_name: string | null } | null }
  console.log('Admin check — email:', user.email, 'role:', profile?.role)

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard')
  }

  const navItems = [
    { href: '/admin', label: 'Overview', icon: '▦' },
    { href: '/admin/users', label: 'Users', icon: '◉' },
    { href: '/admin/draws', label: 'Draw engine', icon: '◈' },
    { href: '/admin/charities', label: 'Charities', icon: '♡' },
    { href: '/admin/winners', label: 'Winners', icon: '◆' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed h-full">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Admin panel</p>
              <p className="text-slate-500 text-xs">Golf for Good</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-sm group"
            >
              <span className="text-base group-hover:text-purple-400 transition-colors">
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-800 mt-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors text-sm"
            >
              ← Back to dashboard
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-purple-800 flex items-center justify-center text-xs text-white font-medium">
              {profile.full_name?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <div>
              <p className="text-white text-sm font-medium">
                {profile.full_name ?? 'Admin'}
              </p>
              <p className="text-purple-400 text-xs">Administrator</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      <main className="flex-1 ml-64 min-h-screen">
        {children}
      </main>
    </div>
  )
}