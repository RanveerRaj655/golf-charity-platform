'use client'

import { useState } from 'react'
import type { Charity } from '@/types'

export function CharityManager({
  initialCharities,
}: {
  initialCharities: Charity[]
}) {
  const [charities, setCharities] = useState<Charity[]>(initialCharities)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch('/api/charities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          website_url: websiteUrl,
          is_featured: isFeatured,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error)
        setSaving(false)
        return
      }

      setCharities(prev => [data.charity, ...prev])
      setName('')
      setDescription('')
      setWebsiteUrl('')
      setIsFeatured(false)
    } catch (err) {
      console.error(err)
      setError('Something went wrong')
    }

    setSaving(false)
  }

  async function toggleActive(id: string, current: boolean) {
    setToggling(id)

    try {
      await fetch('/api/charities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_active: !current }),
      })

      setCharities(prev =>
        prev.map(c =>
          c.id === id ? { ...c, is_active: !current } : c
        )
      )
    } catch (err) {
      console.error(err)
    }

    setToggling(null)
  }

  async function toggleFeatured(id: string, current: boolean) {
    setToggling(id)

    try {
      await fetch('/api/charities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_featured: !current }),
      })

      setCharities(prev =>
        prev.map(c =>
          c.id === id ? { ...c, is_featured: !current } : c
        )
      )
    } catch (err) {
      console.error(err)
    }

    setToggling(null)
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

      {/* Add form */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-fit">
        <h2 className="text-white font-medium mb-4">Add charity</h2>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="Charity name"
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Brief description..."
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Website URL</label>
            <input
              type="url"
              value={websiteUrl}
              onChange={e => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={e => setIsFeatured(e.target.checked)}
              className="accent-purple-500"
            />
            <span className="text-slate-300 text-sm">Featured on homepage</span>
          </label>

          {error && (
            <p className="text-red-400 text-sm bg-red-950/50 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm"
          >
            {saving ? 'Adding...' : 'Add charity'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="xl:col-span-2 space-y-3">
        {charities.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
            <p className="text-slate-400 text-sm">No charities yet</p>
          </div>
        ) : (
          charities.map(charity => (
            <div
              key={charity.id}
              className={`bg-slate-900 border rounded-xl p-5 ${
                charity.is_active
                  ? 'border-slate-800'
                  : 'border-slate-800/50 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-medium truncate">
                      {charity.name}
                    </p>

                    {charity.is_featured && (
                      <span className="text-xs bg-amber-900/50 border border-amber-800 text-amber-400 px-2 py-0.5 rounded-full">
                        Featured
                      </span>
                    )}

                    {!charity.is_active && (
                      <span className="text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">
                        Inactive
                      </span>
                    )}
                  </div>

                  {charity.description && (
                    <p className="text-slate-400 text-sm line-clamp-2">
                      {charity.description}
                    </p>
                  )}

                  {/* ✅ FIXED */}
                  {charity.website_url && (
                    <a
                      href={charity.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 text-xs hover:text-blue-300 mt-1 inline-block"
                    >
                      {charity.website_url}
                    </a>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() =>
                      toggleFeatured(charity.id, charity.is_featured)
                    }
                    disabled={toggling === charity.id}
                    className="text-xs px-3 py-1.5 border border-slate-700 text-slate-400 hover:text-amber-400 rounded-lg"
                  >
                    {charity.is_featured ? 'Unfeature' : 'Feature'}
                  </button>

                  <button
                    onClick={() =>
                      toggleActive(charity.id, charity.is_active)
                    }
                    disabled={toggling === charity.id}
                    className="text-xs px-3 py-1.5 rounded-lg border"
                  >
                    {charity.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}