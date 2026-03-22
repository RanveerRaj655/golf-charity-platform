import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/dashboard')

  const { data: charities } = await supabase
    .from('charities')
    .select('id, name, description, is_featured')
    .eq('is_featured', true)
    .eq('is_active', true)
    .limit(3)

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Nav */}
      <nav className="border-b border-slate-800 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-sm">
            G
          </div>
          <span className="font-semibold text-white">Golf for Good</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-slate-400 hover:text-white text-sm transition-colors px-4 py-2"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-8 py-24 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-950/50 border border-emerald-800 rounded-full px-4 py-1.5 text-emerald-400 text-sm mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
          Monthly draws. Real prizes. Real impact.
        </div>
        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 tracking-tight">
          Play golf.{' '}
          <span className="text-emerald-400">Win prizes.</span>
          <br />
          Change lives.
        </h1>
        <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Every subscription funds a charity you choose.
          Every Stableford score you enter is your ticket into our monthly prize draws.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/register"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
          >
            Start for £9.99 / month
          </Link>
          <Link
            href="/login"
            className="text-slate-400 hover:text-white px-8 py-4 rounded-xl text-lg transition-colors border border-slate-700 hover:border-slate-500"
          >
            Sign in
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="px-8 py-20 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
        <p className="text-slate-400 text-center mb-12">Three steps. That&apos;s it.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Subscribe',
              description: 'Choose monthly or yearly. A portion of every payment goes directly to your chosen charity.',
              color: 'emerald',
            },
            {
              step: '02',
              title: 'Enter your scores',
              description: 'Log your last 5 Stableford scores. These become your draw numbers each month.',
              color: 'blue',
            },
            {
              step: '03',
              title: 'Win prizes',
              description: 'Match 3, 4, or all 5 drawn numbers to win from the monthly prize pool.',
              color: 'amber',
            },
          ].map(item => (
            <div
              key={item.step}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-8"
            >
              <div className={`text-4xl font-bold mb-4 ${
                item.color === 'emerald' ? 'text-emerald-400' :
                item.color === 'blue' ? 'text-blue-400' : 'text-amber-400'
              }`}>
                {item.step}
              </div>
              <h3 className="text-white text-xl font-semibold mb-3">{item.title}</h3>
              <p className="text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prize pool breakdown */}
      <section className="px-8 py-20 bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Prize pool breakdown</h2>
          <p className="text-slate-400 text-center mb-12">
            Every subscription is split transparently across prizes and charity.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[
              { match: '5 numbers', pool: '40%', label: 'Jackpot', note: 'Rolls over monthly if unclaimed', color: 'amber' },
              { match: '4 numbers', pool: '35%', label: 'Second tier', note: 'Split among all 4-match winners', color: 'blue' },
              { match: '3 numbers', pool: '25%', label: 'Third tier', note: 'Split among all 3-match winners', color: 'emerald' },
            ].map(tier => (
              <div
                key={tier.match}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center"
              >
                <p className={`text-4xl font-bold mb-2 ${
                  tier.color === 'amber' ? 'text-amber-400' :
                  tier.color === 'blue' ? 'text-blue-400' : 'text-emerald-400'
                }`}>
                  {tier.pool}
                </p>
                <p className="text-white font-medium">{tier.match}</p>
                <p className="text-slate-500 text-sm mt-1">{tier.note}</p>
              </div>
            ))}
          </div>
          <div className="bg-emerald-950/30 border border-emerald-900 rounded-xl p-6 text-center">
            <p className="text-emerald-400 text-2xl font-bold mb-1">10%+ to charity</p>
            <p className="text-slate-400">
              Every subscriber directs a minimum of 10% of their subscription to a charity of their choice.
              You can increase this to 100% if you want.
            </p>
          </div>
        </div>
      </section>

      {/* Featured charities */}
      {charities && charities.length > 0 && (
        <section className="px-8 py-20 max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Supported charities</h2>
          <p className="text-slate-400 text-center mb-12">
            Choose from our listed charities when you subscribe.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {charities.map(charity => (
              <div
                key={charity.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-900/50 border border-emerald-800 flex items-center justify-center text-emerald-400 text-sm font-bold">
                    {charity.name[0]}
                  </div>
                  <p className="text-white font-medium text-sm">{charity.name}</p>
                </div>
                {charity.description && (
                  <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                    {charity.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-8 py-24 text-center border-t border-slate-800">
        <h2 className="text-4xl font-bold mb-4">Ready to play for good?</h2>
        <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
          Join today. Your game could change someone&apos;s life.
        </p>
        <Link
          href="/register"
          className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-10 py-4 rounded-xl text-lg transition-colors"
        >
          Create your account
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-8 py-8 text-center">
        <p className="text-slate-600 text-sm">
          © {new Date().getFullYear()} Golf for Good · Built with purpose
        </p>
      </footer>

    </div>
  )
}