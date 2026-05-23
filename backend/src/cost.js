/** Claude Haiku 4.5 — https://platform.claude.com/docs/en/about-claude/pricing */
export const HAIKU_45_PRICING = {
  model: 'claude-haiku-4-5-20251001',
  inputPerMTok: 1.0,
  outputPerMTok: 5.0,
  cacheWrite5mPerMTok: 1.25,
  cacheReadPerMTok: 0.1
}

/**
 * @param {import('@anthropic-ai/sdk').Messages.Usage | null | undefined} usage
 */
export function computeCostFromUsage(usage) {
  if (!usage) {
    return {
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      cacheCreationTokens: 0,
      inputCostUsd: 0,
      outputCostUsd: 0,
      cacheReadCostUsd: 0,
      cacheCreationCostUsd: 0,
      totalCostUsd: 0
    }
  }

  const inputTokens = usage.input_tokens ?? 0
  const outputTokens = usage.output_tokens ?? 0
  const cacheReadTokens = usage.cache_read_input_tokens ?? 0
  const cacheCreationTokens = usage.cache_creation_input_tokens ?? 0

  const { inputPerMTok, outputPerMTok, cacheWrite5mPerMTok, cacheReadPerMTok } = HAIKU_45_PRICING

  const inputCostUsd = (inputTokens / 1_000_000) * inputPerMTok
  const outputCostUsd = (outputTokens / 1_000_000) * outputPerMTok
  const cacheReadCostUsd = (cacheReadTokens / 1_000_000) * cacheReadPerMTok
  const cacheCreationCostUsd = (cacheCreationTokens / 1_000_000) * cacheWrite5mPerMTok
  const totalCostUsd = inputCostUsd + outputCostUsd + cacheReadCostUsd + cacheCreationCostUsd

  return {
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheCreationTokens,
    inputCostUsd,
    outputCostUsd,
    cacheReadCostUsd,
    cacheCreationCostUsd,
    totalCostUsd
  }
}

export function formatUsd(amount) {
  if (amount >= 0.01) return `$${amount.toFixed(3)}`
  if (amount >= 0.001) return `$${amount.toFixed(4)}`
  return `$${amount.toFixed(5)}`
}

export function formatCents(amount) {
  const cents = amount * 100
  if (cents >= 1) return `${cents.toFixed(2)}¢`
  if (cents >= 0.1) return `${cents.toFixed(2)}¢`
  return `${(amount * 1000).toFixed(2)} millicents` // sub-cent; use dollars on video
}
