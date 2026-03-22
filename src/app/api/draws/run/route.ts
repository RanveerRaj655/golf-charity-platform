import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { generateRandomDraw } from '@/lib/draw-engine/random'
import { generateWeightedDraw } from '@/lib/draw-engine/weighted'
import { processAllEntries } from '@/lib/draw-engine/matcher'
import { calculatePrizePool, splitPrizeAmongWinners } from '@/lib/prize-pool/calculator'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('users').select('role').eq('id', user.id).single() as { data: { role: string } | null }
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { draw_id, publish } = await request.json()
    const service = createServiceClient()

    // Get draw
    const { data: draw } = await service
      .from('draws').select('*').eq('id', draw_id).single() as { data: any | null }
    if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 })

    // Get all active subscribers with scores
    const { data: activeSubscriptions } = await service
      .from('subscriptions')
      .select('user_id, plan_type')
      .eq('status', 'active') as { data: any[] | null }

    if (!activeSubscriptions || activeSubscriptions.length === 0) {
      return NextResponse.json({ error: 'No active subscribers' }, { status: 400 })
    }

    const subscriberIds = activeSubscriptions.map(s => s.user_id)

    // Get latest 5 scores for each subscriber
    const entries: Array<{ user_id: string; score_snapshot: number[] }> = []

    for (const userId of subscriberIds) {
      const { data: scores } = await service
        .from('scores')
        .select('stableford_score')
        .eq('user_id', userId)
        .order('played_on', { ascending: false })
        .limit(5) as { data: any[] | null }

      if (scores && scores.length > 0) {
        entries.push({
          user_id: userId,
          score_snapshot: scores.map(s => s.stableford_score),
        })
      }
    }

    if (entries.length === 0) {
      return NextResponse.json({ error: 'No entries with scores found' }, { status: 400 })
    }

    // Generate drawn numbers
    let drawnNumbers: number[]
    if (draw.draw_type === 'weighted') {
      const allScores = entries.flatMap(e => e.score_snapshot)
      drawnNumbers = generateWeightedDraw(allScores)
    } else {
      drawnNumbers = generateRandomDraw()
    }

    // Process matches
    const results = processAllEntries(entries, drawnNumbers)

    // Calculate prize pool
    const monthlyCount = activeSubscriptions.filter(s => s.plan_type === 'monthly').length
    const yearlyCount = activeSubscriptions.filter(s => s.plan_type === 'yearly').length
    const pool = calculatePrizePool(monthlyCount, yearlyCount)

    // Add jackpot rollover
    const jackpotTotal = pool.pool5match + (draw.jackpot_amount ?? 0)

    // Count winners per tier
    const winners5 = results.filter(r => r.matchType === '5_match')
    const winners4 = results.filter(r => r.matchType === '4_match')
    const winners3 = results.filter(r => r.matchType === '3_match')

    const status = publish ? 'published' : 'simulated'

    // Update draw
    await (service.from('draws') as any).update({
      drawn_numbers: drawnNumbers,
      status,
      jackpot_amount: jackpotTotal,
      jackpot_rolled_over: winners5.length === 0,
      published_at: publish ? new Date().toISOString() : null,
    }).eq('id', draw_id)

    // Save draw entries
    await (service.from('draw_entries') as any).upsert(
      entries.map(e => {
        const result = results.find(r => r.userId === e.user_id)
        return {
          draw_id,
          user_id: e.user_id,
          score_snapshot: e.score_snapshot,
          match_count: result?.matchCount ?? 0,
        }
      }),
      { onConflict: 'draw_id,user_id' }
    )

    // Save winners only if publishing
    if (publish) {
      const winnerRows: any[] = []

      winners5.forEach(w => {
        winnerRows.push({
          draw_id,
          user_id: w.userId,
          match_type: '5_match',
          prize_amount: splitPrizeAmongWinners(jackpotTotal, winners5.length),
        })
      })
      winners4.forEach(w => {
        winnerRows.push({
          draw_id,
          user_id: w.userId,
          match_type: '4_match',
          prize_amount: splitPrizeAmongWinners(pool.pool4match, winners4.length),
        })
      })
      winners3.forEach(w => {
        winnerRows.push({
          draw_id,
          user_id: w.userId,
          match_type: '3_match',
          prize_amount: splitPrizeAmongWinners(pool.pool3match, winners3.length),
        })
      })

      if (winnerRows.length > 0) {
        await (service.from('winners') as any).insert(winnerRows)
      }

      // Save prize pool record
      await service.from('prize_pool_contributions').upsert({
        draw_month: draw.month_year,
        total_pool: pool.total,
        pool_5match: jackpotTotal,
        pool_4match: pool.pool4match,
        pool_3match: pool.pool3match,
        active_subscribers: activeSubscriptions.length,
      } as any, { onConflict: 'draw_month' })
    }

    return NextResponse.json({
      success: true,
      drawn_numbers: drawnNumbers,
      status,
      summary: {
        total_entries: entries.length,
        winners_5match: winners5.length,
        winners_4match: winners4.length,
        winners_3match: winners3.length,
        jackpot: jackpotTotal,
        rolled_over: winners5.length === 0,
      },
    })

  } catch (error: any) {
    console.error('Draw run error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}