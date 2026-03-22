'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Charity = {
  id: string
  name: string
  description: string | null
  image_url: string | null
  is_featured: boolean
}

export function CharitySelector({
  charities,
  currentSelection,
  userId,
}: {
  charities: Charity[]
  currentSelection: any
  userId: string
}) {
  const supabase = createClient()
  const [selectedId, setSelectedId] = useState<string>(
    currentSelection?.charity_id ?? ''
  )
  const [percent, setPercent] = useState<number>(
    currentSelection?.contribution_percent ?? 10
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (!selectedId) {
      setError('Please select a charity first')
      return
    }
    setSaving(true)
    setError(null)

    const { error: upsertError } = await supabase
      .from('charity_selections')
      .upsert({
        user_id: userId,
        charity_id: selectedId,
        contribution_percent: percent,
        selected_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })

    if (upsertError) {
      setError(upsertError.message)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  if (charities.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
        <p className="text-slate-400">No charities available yet.</p>
        <p className="text-slate-600 text-sm mt-1">Check back soon — the admin is adding them.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

      {/* Charity list */}
      <div className="xl:col-span-2 space-y-3">
        {charities.map((charity) => (
          <button
            key={charity.id}
            onClick={() => setSelectedId(charity.id)}
            className={`w-full text-left p-5 rounded-xl border transition-all ${
              selectedId === charity.id
                ? 'border-emerald-600 bg-emerald-950/30'
                : 'border-slate-700 bg-slate-900 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center ${
                selectedId === charity.id
                  ? 'border-emerald-500 bg-emerald-500'
                  : 'border-slate-600'
              }`}>
                {selectedId === charity.id && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-white font-medium">{charity.name}</p>
                  {charity.is_featured && (
                    <span className="text-xs bg-amber-900/50 text-amber-400 border border-amber-800 px-2 py-0.5 rounded-full">
                      Featured
                    </span>
                  )}
                </div>
                {charity.description && (
                  <p className="text-slate-400 text-sm mt-1 leading-relaxed">
                    {charity.description}
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Contribution settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-fit">
        <h2 className="text-white font-medium mb-6">Contribution</h2>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-slate-300 text-sm">Your contribution</label>
            <span className="text-emerald-400 font-bold text-lg">{percent}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={percent}
            onChange={(e) => setPercent(parseInt(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>10% min</span>
            <span>100% max</span>
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-4 mb-6 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">To charity</span>
            <span className="text-emerald-400 font-medium">{percent}%</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Prize pool</span>
            <span className="text-white">{100 - percent}%</span>
          </div>
        </div>

        {error && (
          <div className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        {saved && (
          <div className="text-sm text-emerald-400 bg-emerald-950/50 border border-emerald-800 rounded-lg px-3 py-2 mb-4">
            Saved successfully!
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving || !selectedId}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition-colors"
        >
          {saving ? 'Saving...' : 'Save selection'}
        </button>

        {!selectedId && (
          <p className="text-slate-600 text-xs text-center mt-2">
            Select a charity on the left first
          </p>
        )}
      </div>

    </div>
  )
}