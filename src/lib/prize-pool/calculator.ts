export type PrizePoolBreakdown = {
  total: number
  pool5match: number
  pool4match: number
  pool3match: number
}

const MONTHLY_PRICE = 9.99
const YEARLY_PRICE_MONTHLY = 99.99 / 12

// Prize pool % of subscription (after charity minimum 10%)
const PRIZE_POOL_SHARE = 0.75 // 75% of sub goes to prize pool when charity is 10%

export function calculatePrizePool(
  monthlySubscribers: number,
  yearlySubscribers: number
): PrizePoolBreakdown {
  const monthlyRevenue = monthlySubscribers * MONTHLY_PRICE
  const yearlyRevenue = yearlySubscribers * YEARLY_PRICE_MONTHLY
  const totalRevenue = monthlyRevenue + yearlyRevenue
  const total = parseFloat((totalRevenue * PRIZE_POOL_SHARE).toFixed(2))

  return {
    total,
    pool5match: parseFloat((total * 0.40).toFixed(2)),
    pool4match: parseFloat((total * 0.35).toFixed(2)),
    pool3match: parseFloat((total * 0.25).toFixed(2)),
  }
}

export function splitPrizeAmongWinners(
  poolAmount: number,
  winnerCount: number
): number {
  if (winnerCount === 0) return 0
  return parseFloat((poolAmount / winnerCount).toFixed(2))
}