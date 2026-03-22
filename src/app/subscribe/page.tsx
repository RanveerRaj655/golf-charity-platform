'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function SubscribeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const cancelled = searchParams.get('cancelled')
  const [loading, setLoading] = useState<'monthly' | 'yearly' | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubscribe(planType: 'monthly' | 'yearly') {
    setLoading(planType)
    setError(null)

    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planType }),
    })

    const data = await res.json()

    if (!res.ok || data.error) {
      setError(data.error || 'Something went wrong')
      setLoading(null)
      return
    }

    window.location.href = data.url
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Play golf. Change lives.
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Every subscription funds charity. Every score enters you into monthly prize draws.
          </p>
        </div>

        {cancelled && (
          <div className="mb-6 text-center text-sm text-amber-400 bg-amber-950/40 border border-amber-800 rounded-lg px-4 py-3">
            Checkout was cancelled — your subscription is still inactive.
          </div>
        )}

        {error && (
          <div className="mb-6 text-center text-sm text-red-400 bg-red-950/40 border border-red-800 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Monthly */}
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 flex flex-col">
            <div className="mb-6">
              <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Monthly</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">£9.99</span>
                <span className="text-slate-400">/ month</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {[
                'Enter monthly prize draws',
                '5-score Stableford tracker',
                'Support your chosen charity',
                'Cancel anytime',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-slate-300 text-sm">
                  <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe('monthly')}
              disabled={loading !== null}
              className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading === 'monthly' ? 'Redirecting...' : 'Subscribe monthly'}
            </button>
          </div>

          {/* Yearly */}
          <div className="bg-slate-900 border border-emerald-600 rounded-2xl p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
              Save 17%
            </div>
            <div className="mb-6">
              <p className="text-emerald-400 text-sm font-medium uppercase tracking-wider mb-2">Yearly</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">£99.99</span>
                <span className="text-slate-400">/ year</span>
              </div>
              <p className="text-slate-500 text-sm mt-1">£8.33 / month equivalent</p>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {[
                'Everything in monthly',
                '2 months free vs monthly',
                'Priority draw entry',
                'Charity impact report',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-slate-300 text-sm">
                  <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleSubscribe('yearly')}
              disabled={loading !== null}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading === 'yearly' ? 'Redirecting...' : 'Subscribe yearly'}
            </button>
          </div>

        </div>

        {/* Prize pool breakdown */}
        <div className="mt-10 bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <p className="text-slate-400 text-sm text-center mb-4 uppercase tracking-wider">How your subscription is split</p>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-white">40%</p>
              <p className="text-xs text-slate-500 mt-1">Jackpot pool</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400">10%+</p>
              <p className="text-xs text-slate-500 mt-1">Your charity</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">50%</p>
              <p className="text-xs text-slate-500 mt-1">Prize tiers 2 & 3</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default function SubscribePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <SubscribeContent />
    </Suspense>
  )
}