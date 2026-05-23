import './loadEnv.js'
import Anthropic from '@anthropic-ai/sdk'
import { jsonrepair } from 'jsonrepair'
import { computeCostFromUsage, formatCents, formatUsd } from './cost.js'

export const CLAUDE_MODEL = 'claude-haiku-4-5-20251001'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

const MAX_ATTEMPTS = 4

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryableApiError(err) {
  const status = err?.status ?? err?.statusCode
  if (status === 529 || status === 503 || status === 500 || status === 429) return true
  const text = `${err?.message ?? ''} ${JSON.stringify(err?.error ?? '')}`
  return /overloaded|rate.?limit|temporarily unavailable/i.test(text)
}

export function formatAnthropicError(err) {
  if (isRetryableApiError(err)) {
    return 'The kitchen is busy right now — please wait a few seconds and try again.'
  }
  const msg = err instanceof Error ? err.message : String(err ?? 'Unknown error')
  if (/api_key|authentication|401/i.test(msg)) {
    return 'Kitchen API key is missing or invalid.'
  }
  if (msg.length > 160 || msg.includes('"type":"error"')) {
    return 'Something went wrong talking to the kitchen. Please try again.'
  }
  return msg
}

async function createMessageWithRetry(params) {
  let lastError
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      return await client.messages.create(params)
    } catch (err) {
      lastError = err
      if (!isRetryableApiError(err) || attempt === MAX_ATTEMPTS - 1) break
      const delayMs = 1000 * (attempt + 1) + Math.floor(Math.random() * 400)
      console.warn(`Claude overloaded (attempt ${attempt + 1}/${MAX_ATTEMPTS}), retrying in ${delayMs}ms…`)
      await sleep(delayMs)
    }
  }
  throw new Error(formatAnthropicError(lastError))
}

export function cleanJsonText(raw) {
  return String(raw || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim()
}

/** Parse model JSON; repair minor issues; detect truncation. */
export function parseModelJson(raw, stopReason) {
  const cleaned = cleanJsonText(raw)

  if (stopReason === 'max_tokens') {
    throw new Error(
      'Order was too large for one reply — try fewer items per message or use the Menu tab to add items.'
    )
  }

  if (!cleaned) {
    throw new Error('Model returned an empty response')
  }

  try {
    return JSON.parse(cleaned)
  } catch (firstError) {
    try {
      return JSON.parse(jsonrepair(cleaned))
    } catch {
      const detail = firstError instanceof Error ? firstError.message : String(firstError)
      console.error('Failed to parse model JSON (first 500 chars):', cleaned.slice(0, 500))
      throw new Error(
        `Could not read the order response (${detail}). Try a smaller batch of items.`
      )
    }
  }
}

function extractTextFromClaudeMessage(message) {
  const textBlocks = message.content.filter((block) => block.type === 'text')
  return textBlocks.map((block) => block.text).join('\n').trim()
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) return []

  return history
    .filter(
      (entry) =>
        entry &&
        (entry.role === 'user' || entry.role === 'assistant') &&
        typeof entry.content === 'string' &&
        entry.content.trim() !== ''
    )
    .map((entry) => ({
      role: entry.role,
      content: entry.content.trim()
    }))
    .slice(-20)
}

/**
 * Build system blocks: cache static prompt; cart + rules refresh every request.
 */
export function buildSystemBlocks(staticPromptPrefix, cartStateText, rulesAndExamplesSuffix) {
  return [
    {
      type: 'text',
      text: staticPromptPrefix,
      cache_control: { type: 'ephemeral' }
    },
    {
      type: 'text',
      text: `${cartStateText}\n\n${rulesAndExamplesSuffix}`
    }
  ]
}

/**
 * Calls Claude with a cached static system prefix and fresh cart state each turn.
 */
export async function completeChat(systemBlocks, userMessage, history = []) {
  const priorMessages = normalizeHistory(history)

  const messages = [
    ...priorMessages,
    {
      role: 'user',
      content: userMessage
    }
  ]

  console.log('SENDING TO CLAUDE:', JSON.stringify(messages, null, 2))

  const message = await createMessageWithRetry({
    model: CLAUDE_MODEL,
    max_tokens: 8192,
    temperature: 0,
    system: systemBlocks,
    messages
  })

  const raw = extractTextFromClaudeMessage(message)
  const parsed = parseModelJson(raw, message.stop_reason)

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Model returned a non-object JSON payload')
  }
  if (!Array.isArray(parsed.actions)) {
    throw new Error('Model JSON missing actions array')
  }
  if (typeof parsed.response !== 'string') {
    throw new Error('Model JSON missing response string')
  }

  const cost = computeCostFromUsage(message.usage)
  console.log(
    'CLAUDE_USAGE:',
    JSON.stringify({
      ...cost,
      totalFormatted: formatUsd(cost.totalCostUsd),
      totalCents: formatCents(cost.totalCostUsd)
    })
  )

  return { ...parsed, usage: message.usage, cost }
}
