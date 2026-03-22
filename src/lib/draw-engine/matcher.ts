export type MatchResult = {
  userId: string
  matchCount: number
  matchType: '5_match' | '4_match' | '3_match' | null
  matchedNumbers: number[]
}

export function matchScoresToDraw(
  userScores: number[],
  drawnNumbers: number[]
): { matchCount: number; matchType: MatchResult['matchType']; matchedNumbers: number[] } {
  const matched = userScores.filter(s => drawnNumbers.includes(s))
  const matchCount = matched.length

  let matchType: MatchResult['matchType'] = null
  if (matchCount >= 5) matchType = '5_match'
  else if (matchCount === 4) matchType = '4_match'
  else if (matchCount === 3) matchType = '3_match'

  return { matchCount, matchType, matchedNumbers: matched }
}

export function processAllEntries(
  entries: Array<{ user_id: string; score_snapshot: number[] }>,
  drawnNumbers: number[]
): MatchResult[] {
  return entries.map(entry => {
    const { matchCount, matchType, matchedNumbers } = matchScoresToDraw(
      entry.score_snapshot,
      drawnNumbers
    )
    return {
      userId: entry.user_id,
      matchCount,
      matchType,
      matchedNumbers,
    }
  })
}