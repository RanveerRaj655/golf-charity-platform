'use client'

import { useState } from 'react'

type Winner = {
  id: string
  match_type: string
  prize_amount: number
  verification_status: string
  payout_status: string
  proof_url: string | null
  created_at: string
  users: { full_name: string | null; email: string } | null
  draws: { month_year: string } | null
}

export function WinnerVerifier({ initialWinners }: { initialWinners: Winner[] }) {
  const [winners, setWinners] = useState<Winner[]>(initialWinners)
  const [updating, setUpdating] = useState<string | null>(null)

  async function updateStatus(
    winnerId: string,
    field: 'verification_status' | 'payout_status',
    value: string
  ) {
    setUpdating(winnerId)

    try {
      const res = await fetch('/api/winners/verify', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner_id: winnerId, field, value }),
      })

      if (res.ok) {
        setWinners(prev =>
          prev.map(w =>
            w.id === winnerId ? { ...w, [field]: value } : w
          )
        )
      }
    } catch (err) {
      console.error('Update failed:', err)
    }

    setUpdating(null)
  }

  const pending = winners.filter(w => w.verification_status === 'pending')
  const reviewed = winners.filter(w => w.verification_status !== 'pending')

  if (winners.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
        <p className="text-slate-400 text-sm">No winners yet</p>
        <p className="text-slate-600 text-xs mt-1">
          Winners will appear here after a draw is published
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {pending.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-sm font-medium uppercase tracking-wider text-amber-400">
              Pending review
            </h2>
            <span className="bg-amber-900/50 border border-amber-800 text-amber-400 text-xs px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          </div>

          <div className="space-y-3">
            {pending.map(winner => (
              <WinnerCard
                key={winner.id}
                winner={winner}
                updating={updating === winner.id}
                onUpdate={updateStatus}
              />
            ))}
          </div>
        </section>
      )}

      {reviewed.length > 0 && (
        <section>
          <h2 className="text-sm font-medium uppercase tracking-wider text-slate-400 mb-4">
            All winners
          </h2>

          <div className="space-y-3">
            {reviewed.map(winner => (
              <WinnerCard
                key={winner.id}
                winner={winner}
                updating={updating === winner.id}
                onUpdate={updateStatus}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function WinnerCard({
  winner,
  updating,
  onUpdate,
}: {
  winner: Winner
  updating: boolean
  onUpdate: (
    id: string,
    field: 'verification_status' | 'payout_status',
    value: string
  ) => void
}) {
  const matchLabels: Record<string, string> = {
    '5_match': '5-number match',
    '4_match': '4-number match',
    '3_match': '3-number match',
  }

  const verifyBadge: Record<string, string> = {
    approved: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
    rejected: 'bg-red-900/50 text-red-400 border-red-800',
    pending: 'bg-amber-900/50 text-amber-400 border-amber-800',
  }

  const payoutBadge: Record<string, string> = {
    paid: 'bg-emerald-900/50 text-emerald-400 border-emerald-800',
    pending: 'bg-slate-800 text-slate-400 border-slate-700',
  }

  const userName =
    winner.users?.full_name ?? winner.users?.email ?? 'Unknown user'

  const drawMonth = winner.draws?.month_year ?? 'Unknown draw'
  const matchLabel = matchLabels[winner.match_type] ?? winner.match_type

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-white font-medium truncate">{userName}</p>
          <p className="text-slate-400 text-sm mt-0.5">
            {matchLabel} · {drawMonth}
          </p>
          <p className="text-emerald-400 font-semibold mt-2">
            £{Number(winner.prize_amount).toFixed(2)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span
            className={`text-xs px-2 py-0.5 rounded-full border ${
              verifyBadge[winner.verification_status] ?? verifyBadge.pending
            }`}
          >
            {winner.verification_status}
          </span>

          <span
            className={`text-xs px-2 py-0.5 rounded-full border ${
              payoutBadge[winner.payout_status] ?? payoutBadge.pending
            }`}
          >
            {winner.payout_status}
          </span>
        </div>
      </div>

      {/* ✅ FIXED SECTION */}
      {winner.proof_url && (
        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-slate-500 text-xs mb-1">Proof submitted</p>
          <a
            href={winner.proof_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 text-sm hover:text-blue-300 underline"
          >
            View proof document →
          </a>
        </div>
      )}

      {!winner.proof_url && winner.verification_status === 'pending' && (
        <div className="mt-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <p className="text-slate-600 text-xs">
            No proof uploaded yet
          </p>
        </div>
      )}

      <div className="flex gap-2 mt-4 flex-wrap">
        {winner.verification_status === 'pending' && (
          <>
            <button
              onClick={() =>
                onUpdate(winner.id, 'verification_status', 'approved')
              }
              disabled={updating}
              className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs"
            >
              {updating ? 'Saving...' : 'Approve'}
            </button>

            <button
              onClick={() =>
                onUpdate(winner.id, 'verification_status', 'rejected')
              }
              disabled={updating}
              className="px-4 py-1.5 bg-red-900/50 hover:bg-red-800/50 disabled:opacity-50 border border-red-700 text-red-300 rounded-lg text-xs"
            >
              {updating ? 'Saving...' : 'Reject'}
            </button>
          </>
        )}

        {winner.verification_status === 'approved' &&
          winner.payout_status === 'pending' && (
            <button
              onClick={() =>
                onUpdate(winner.id, 'payout_status', 'paid')
              }
              disabled={updating}
              className="px-4 py-1.5 bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white rounded-lg text-xs"
            >
              {updating ? 'Saving...' : 'Mark as paid'}
            </button>
          )}

        {winner.verification_status === 'approved' &&
          winner.payout_status === 'paid' && (
            <span className="px-4 py-1.5 text-emerald-400 text-xs">
              Payout complete
            </span>
          )}

        {winner.verification_status === 'rejected' && (
          <button
            onClick={() =>
              onUpdate(winner.id, 'verification_status', 'pending')
            }
            disabled={updating}
            className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-300 rounded-lg text-xs"
          >
            Reset to pending
          </button>
        )}
      </div>
    </div>
  )
}