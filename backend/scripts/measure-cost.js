/**
 * Run representative chat scenarios and print real per-request costs from Anthropic usage.
 * Usage: node scripts/measure-cost.js
 */
import '../src/loadEnv.js'
import { buildSystemBlocks, completeChat } from '../src/anthropicClient.js'
import { computeCostFromUsage, formatCents, formatUsd, HAIKU_45_PRICING } from '../src/cost.js'
import { formatCartForPrompt } from '../src/formatCart.js'
import { applyCartActions } from '../src/reducer.js'
import { SYSTEM_PROMPT } from '../src/prompt.js'

const CART_MARKER = '## CURRENT CART\n{{CART_STATE}}\n'
const cartIdx = SYSTEM_PROMPT.indexOf(CART_MARKER)
const STATIC_PREFIX = SYSTEM_PROMPT.slice(0, cartIdx + '## CURRENT CART\n'.length)
const RULES_SUFFIX = SYSTEM_PROMPT.slice(cartIdx + CART_MARKER.length)

const SCENARIOS = [
  {
    name: '1. First message (empty cart, cache write)',
    message: 'What do you recommend for two people?',
    cart: [],
    history: []
  },
  {
    name: '2. Simple add (cache warm)',
    message: 'Add a mango lemonade',
    cart: [],
    history: [
      { role: 'user', content: 'What do you recommend?' },
      { role: 'assistant', content: 'Try the Ember Burger and a lemonade!' }
    ]
  },
  {
    name: '3. Demo multi-item + customizations',
    message: 'Add two spicy burgers, one with no tomato, and a mango lemonade',
    cart: [],
    history: []
  },
  {
    name: '4. Clarify flow (steak)',
    message: 'Add a ribeye steak',
    cart: [],
    history: []
  },
  {
    name: '5. Mid-order with cart + history',
    message: 'Remove the spicy one',
    cart: [
      {
        id: 1,
        itemId: 'ember-burger',
        name: 'Ember Burger',
        quantity: 1,
        option: 'Regular',
        price: 16.99,
        customizations: []
      },
      {
        id: 2,
        itemId: 'ember-burger',
        name: 'Ember Burger',
        quantity: 1,
        option: 'Spicy',
        price: 16.99,
        customizations: []
      },
      {
        id: 3,
        itemId: 'lemonade',
        name: 'Lemonade',
        quantity: 1,
        option: 'Mango',
        price: 4.99,
        customizations: []
      }
    ],
    history: [
      { role: 'user', content: 'Add two spicy burgers and a mango lemonade' },
      { role: 'assistant', content: 'Added to your cart!' }
    ]
  }
]

function buildUserMessage(message, cart) {
  const cartStateText = formatCartForPrompt(cart)
  return `${message.trim()}\n\n---\nAuthoritative cart for this message (ignore conflicting earlier chat about cart contents):\n${cartStateText}`
}

async function runScenario(scenario) {
  const cartStateText = formatCartForPrompt(scenario.cart)
  const systemBlocks = buildSystemBlocks(STATIC_PREFIX, cartStateText, RULES_SUFFIX)
  const userMessage = buildUserMessage(scenario.message, scenario.cart)

  const result = await completeChat(systemBlocks, userMessage, scenario.history)
  const cart = applyCartActions(scenario.cart, result.actions)
  const cost = result.cost ?? computeCostFromUsage(result.usage)

  return { scenario: scenario.name, cost, actionCount: result.actions?.length ?? 0, cartLines: cart.length }
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY missing — set it in intelligent-bistro/.env')
    process.exit(1)
  }

  console.log('Model:', HAIKU_45_PRICING.model)
  console.log(
    'Rates: input $%s/M, output $%s/M, cache read $%s/M, cache write (5m) $%s/M\n',
    HAIKU_45_PRICING.inputPerMTok,
    HAIKU_45_PRICING.outputPerMTok,
    HAIKU_45_PRICING.cacheReadPerMTok,
    HAIKU_45_PRICING.cacheWrite5mPerMTok
  )

  const results = []

  for (const scenario of SCENARIOS) {
    process.stdout.write(`Running ${scenario.name}… `)
    try {
      const row = await runScenario(scenario)
      results.push(row)
      console.log(formatUsd(row.cost.totalCostUsd), `(${formatCents(row.cost.totalCostUsd)})`)
    } catch (err) {
      console.log('FAILED:', err.message)
      results.push({ scenario: scenario.name, failed: true, error: err.message })
    }
    await new Promise((r) => setTimeout(r, 800))
  }

  const ok = results.filter((r) => r.cost)
  if (ok.length === 0) {
    console.error('\nNo successful API calls.')
    process.exit(1)
  }

  const warm = ok.filter((r) => !r.scenario.includes('First message'))
  const avgWarm =
    warm.reduce((s, r) => s + r.cost.totalCostUsd, 0) / (warm.length || 1)
  const avgAll = ok.reduce((s, r) => s + r.cost.totalCostUsd, 0) / ok.length
  const turnsPerOrder = 7
  const ordersPer1000 = 1000

  console.log('\n--- Per scenario ---')
  for (const r of ok) {
    const c = r.cost
    console.log(`\n${r.scenario}`)
    console.log(
      `  tokens: input=${c.inputTokens} cache_read=${c.cacheReadTokens} cache_write=${c.cacheCreationTokens} output=${c.outputTokens}`
    )
    console.log(
      `  cost:   input=${formatUsd(c.inputCostUsd)} cache_read=${formatUsd(c.cacheReadCostUsd)} cache_write=${formatUsd(c.cacheCreationCostUsd)} output=${formatUsd(c.outputCostUsd)}`
    )
    console.log(`  TOTAL:  ${formatUsd(c.totalCostUsd)} (${formatCents(c.totalCostUsd)})`)
  }

  console.log('\n--- Summary for your walkthrough video ---')
  console.log(`Average per turn (cache warm, n=${warm.length}): ${formatUsd(avgWarm)} (${formatCents(avgWarm)})`)
  console.log(`Average per turn (all scenarios):            ${formatUsd(avgAll)} (${formatCents(avgAll)})`)
  console.log(
    `Estimated full order (~${turnsPerOrder} turns, warm cache): ${formatUsd(avgWarm * turnsPerOrder)} (${formatCents(avgWarm * turnsPerOrder)})`
  )
  console.log(
    `At ${ordersPer1000} orders/month: ~${formatUsd(avgWarm * turnsPerOrder * ordersPer1000)}/month API cost`
  )

  const first = ok.find((r) => r.scenario.includes('First message'))
  if (first) {
    console.log(`\nFirst request in a session (includes cache write): ${formatUsd(first.cost.totalCostUsd)}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
