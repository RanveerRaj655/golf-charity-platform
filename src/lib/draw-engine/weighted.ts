// Weighted draw — numbers that appear MORE in user scores
// are MORE likely to be drawn (rewards common scores)
export function generateWeightedDraw(allScores: number[]): number[] {
  if (allScores.length === 0) {
    // fallback to random if no scores exist
    const nums: number[] = []
    while (nums.length < 5) {
      const n = Math.floor(Math.random() * 45) + 1
      if (!nums.includes(n)) nums.push(n)
    }
    return nums.sort((a, b) => a - b)
  }

  // Build frequency map
  const freq: Record<number, number> = {}
  for (let i = 1; i <= 45; i++) freq[i] = 1 // base weight of 1 for every number
  for (const score of allScores) {
    if (score >= 1 && score <= 45) freq[score] += 2 // boost by frequency
  }

  // Build weighted pool
  const pool: number[] = []
  for (let num = 1; num <= 45; num++) {
    for (let w = 0; w < freq[num]; w++) {
      pool.push(num)
    }
  }

  // Pick 5 unique numbers from weighted pool
  const picked: number[] = []
  const shuffled = pool.sort(() => Math.random() - 0.5)

  for (const n of shuffled) {
    if (!picked.includes(n)) {
      picked.push(n)
      if (picked.length === 5) break
    }
  }

  return picked.sort((a, b) => a - b)
}