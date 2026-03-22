'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Score = {
  id: string
  stableford_score: number
  played_on: string
  created_at: string
}

export function ScoreManager({
  initialScores,
  userId,
}: {
  initialScores: Score[]
  userId: string
}) {
  const supabase = createClient()
  const [scores, setScores] = useState<Score[]>(initialScores)
  const [score, setScore] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const scoreNum = parseInt(score)
    if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) {
      setError('Score must be between 1 and 45')
      setLoading(false)
      return
    }

    const { data, error: insertError } = await (supabase
      .from('scores') as any)
      .insert({ user_id: userId, stableford_score: scoreNum, played_on: date })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    // Refresh scores list
    const { data: updated } = await (supabase
      .from('scores') as any)
      .select('*')
      .eq('user_id', userId)
      .order('played_on', { ascending: false })

    setScores(updated ?? [])
    setScore('')
    setSuccess(true)
    setLoading(false)
    setTimeout(() => setSuccess(false), 3000)
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    await (supabase.from('scores') as any).delete().eq('id', id)
    setScores(scores.filter(s => s.id !== id))
    setDeletingId(null)
  }

  const avgScore = scores.length > 0
    ? (scores.reduce((s, r) => s + r.stableford_score, 0) / scores.length).toFixed(1)
    : null

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

      {/* Entry form */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-white font-medium mb-6">Add new score</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-300 text-sm mb-2">
              Stableford score <span className="text-slate-500">(1–45)</span>
            </label>
            <input
              type="number"
              min={1}
              max={45}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="e.g. 36"
              required
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-3 text-2xl font-bold text-center focus:outline-none focus:border-emerald-500 placeholder:text-slate-600 placeholder:text-base placeholder:font-normal"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-sm mb-2">Date played</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              max={new Date().toISOString().split('T')[0]}
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {success && (
            <div className="text-sm text-emerald-400 bg-emerald-950/50 border border-emerald-800 rounded-lg px-3 py-2">
              Score added successfully!
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition-colors"
          >
            {loading ? 'Saving...' : 'Add score'}
          </button>
        </form>

        {/* Score info */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{scores.length}<span className="text-slate-500 text-base font-normal">/5</span></p>
            <p className="text-slate-500 text-xs mt-1">Scores stored</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-400">{avgScore ?? '—'}</p>
            <p className="text-slate-500 text-xs mt-1">Average score</p>
          </div>
        </div>

        {scores.length === 5 && (
          <p className="text-amber-400 text-xs text-center mt-3 bg-amber-950/30 border border-amber-900 rounded-lg px-3 py-2">
            You have 5 scores stored. Adding a new one will remove your oldest.
          </p>
        )}
      </div>

      {/* Scores list */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-white font-medium mb-6">Your last 5 scores</h2>

        {scores.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 text-2xl">
              ◎
            </div>
            <p className="text-slate-400 text-sm">No scores yet</p>
            <p className="text-slate-600 text-xs mt-1">Add your first round on the left</p>
          </div>
        ) : (
          <div className="space-y-3">
            {scores.map((s, i) => {
              const isTop = s.stableford_score === Math.max(...scores.map(x => x.stableford_score))
              return (
                <div
                  key={s.id}
                  className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-400 font-medium shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold text-lg leading-none">
                      {s.stableford_score}
                      <span className="text-slate-500 text-sm font-normal ml-1">pts</span>
                    </p>
                    <p className="text-slate-500 text-xs mt-1">
                      {new Date(s.played_on).toLocaleDateString('en-GB', {
                        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </p>
                  </div>
                  {isTop && scores.length > 1 && (
                    <span className="text-xs bg-emerald-900/50 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full">
                      Best
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(s.id)}
                    disabled={deletingId === s.id}
                    className="text-slate-600 hover:text-red-400 transition-colors text-sm disabled:opacity-50 ml-2"
                  >
                    {deletingId === s.id ? '...' : '✕'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}