'use client'

import { useState } from 'react'
import type { Draw } from '@/types'

export function DrawRunner({
  initialDraws,
  activeSubscribers,
}: {
  initialDraws: Draw[]
  activeSubscribers: number
}) {
  const [draws, setDraws] = useState<Draw[]>(initialDraws)
  const [monthYear, setMonthYear] = useState(
    new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  )
  const [drawType, setDrawType] = useState<'random' | 'weighted'>('random')
  const [creating, setCreating] = useState(false)
  const [running, setRunning] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, any>>({})
  const [error, setError] = useState<string | null>(null)

  async function handleCreate() {
    setCreating(true)
    setError(null)
    const res = await fetch('/api/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month_year: monthYear, draw_type: drawType }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setCreating(false); return }
    setDraws([data.draw, ...draws])
    setCreating(false)
  }

  async function handleRun(drawId: string, publish: boolean) {
    setRunning(drawId)
    setError(null)
    const res = await fetch('/api/draws/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draw_id: drawId, publish }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setRunning(null); return }
    setResults(prev => ({ ...prev, [drawId]: data }))
    // Update draw status in list
    setDraws(prev => prev.map(d =>
      d.id === drawId ? { ...d, status: data.status, drawn_numbers: data.drawn_numbers } : d
    ))
    setRunning(null)
  }

  return (
    <div className="space-y-6">

      {/* Create new draw */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-white font-medium mb-4">Create new draw</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-400 text-sm mb-2">Month / year</label>
            <input
              type="text"
              value={monthYear}
              onChange={(e) => setMonthYear(e.target.value)}
              placeholder="e.g. January 2026"
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-purple-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-2">Draw type</label>
            <select
              value={drawType}
              onChange={(e) => setDrawType(e.target.value as 'random' | 'weighted')}
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-purple-500 text-sm"
            >
              <option value="random">Random</option>
              <option value="weighted">Weighted (by score frequency)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleCreate}
              disabled={creating}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
            >
              {creating ? 'Creating...' : 'Create draw'}
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-slate-500 text-xs">
          <span>Active subscribers:</span>
          <span className="text-white font-medium">{activeSubscribers}</span>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* Draws list */}
      <div className="space-y-4">
        {draws.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
            <p className="text-slate-400">No draws created yet</p>
          </div>
        ) : (
          draws.map((draw) => (
            <div key={draw.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-white font-medium">{draw.month_year}</h3>
                  <p className="text-slate-500 text-sm mt-0.5">
                    {draw.draw_type} draw · Jackpot: £{Number(draw.jackpot_amount).toFixed(2)}
                  </p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full border ${
                  draw.status === 'published' ? 'bg-emerald-900/50 text-emerald-400 border-emerald-800' :
                  draw.status === 'simulated' ? 'bg-blue-900/50 text-blue-400 border-blue-800' :
                  'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {draw.status}
                </span>
              </div>

              {/* Drawn numbers */}
              {draw.drawn_numbers && (
                <div className="flex gap-2 mb-4">
                  {draw.drawn_numbers.map((n: number) => (
                    <div key={n} className="w-10 h-10 rounded-full bg-purple-900/50 border border-purple-700 flex items-center justify-center text-purple-300 font-bold text-sm">
                      {n}
                    </div>
                  ))}
                </div>
              )}

              {/* Simulation result */}
              {results[draw.id] && (
                <div className="bg-slate-800/50 rounded-lg p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                  <div>
                    <p className="text-white font-bold">{results[draw.id].summary.total_entries}</p>
                    <p className="text-slate-500 text-xs">Entries</p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-bold">{results[draw.id].summary.winners_5match}</p>
                    <p className="text-slate-500 text-xs">5-match winners</p>
                  </div>
                  <div>
                    <p className="text-blue-400 font-bold">{results[draw.id].summary.winners_4match}</p>
                    <p className="text-slate-500 text-xs">4-match winners</p>
                  </div>
                  <div>
                    <p className="text-emerald-400 font-bold">{results[draw.id].summary.winners_3match}</p>
                    <p className="text-slate-500 text-xs">3-match winners</p>
                  </div>
                  {results[draw.id].summary.rolled_over && (
                    <div className="col-span-full">
                      <p className="text-amber-400 text-xs">Jackpot rolled over — no 5-match winner this month</p>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {draw.status !== 'published' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleRun(draw.id, false)}
                    disabled={running === draw.id}
                    className="px-4 py-2 bg-blue-900/50 hover:bg-blue-800/50 border border-blue-700 text-blue-300 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    {running === draw.id ? 'Running...' : 'Simulate'}
                  </button>
                  <button
                    onClick={() => handleRun(draw.id, true)}
                    disabled={running === draw.id}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {running === draw.id ? 'Publishing...' : 'Publish draw'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}