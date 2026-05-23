import './loadEnv.js'
import cors from 'cors'
import express from 'express'

import { buildSystemBlocks, completeChat } from './anthropicClient.js'
import { buildCartStatusReply, isCartStatusQuestion } from './cartStatus.js'
import { formatCartForPrompt } from './formatCart.js'
import { applyCartActions } from './reducer.js'
import { SYSTEM_PROMPT } from './prompt.js'

const CART_SECTION_MARKER = '## CURRENT CART\n{{CART_STATE}}\n'
const cartMarkerIndex = SYSTEM_PROMPT.indexOf(CART_SECTION_MARKER)
if (cartMarkerIndex === -1) {
  throw new Error('SYSTEM_PROMPT is missing CURRENT CART marker')
}
const SYSTEM_PROMPT_STATIC_PREFIX = SYSTEM_PROMPT.slice(0, cartMarkerIndex + '## CURRENT CART\n'.length)
const SYSTEM_PROMPT_RULES_SUFFIX = SYSTEM_PROMPT.slice(cartMarkerIndex + CART_SECTION_MARKER.length)

const PORT = Number(process.env.PORT) || 3000
const app = express()

app.use(cors())
app.use(express.json({ limit: '256kb' }))

app.post('/chat', async (req, res) => {
  console.log('RECEIVED FROM FRONTEND:', JSON.stringify(req.body, null, 2))

  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' })
    return
  }

  const { message, cart, history } = req.body ?? {}

  if (typeof message !== 'string' || message.trim() === '') {
    res.status(400).json({ error: 'Request body must include a non-empty string "message"' })
    return
  }

  if (cart !== undefined && !Array.isArray(cart)) {
    res.status(400).json({ error: '"cart" must be an array when provided' })
    return
  }

  if (history !== undefined && !Array.isArray(history)) {
    res.status(400).json({ error: '"history" must be an array when provided' })
    return
  }

  const cartInput = Array.isArray(cart) ? cart : []
  const historyInput = Array.isArray(history) ? history : []

  try {
    const cartStateText = formatCartForPrompt(cartInput)

    if (isCartStatusQuestion(message)) {
      const statusReply = buildCartStatusReply(cartInput)
      res.json({
        cart: cartInput,
        response: statusReply.response,
        actions: statusReply.actions
      })
      return
    }

    const systemBlocks = buildSystemBlocks(
      SYSTEM_PROMPT_STATIC_PREFIX,
      cartStateText,
      SYSTEM_PROMPT_RULES_SUFFIX
    )

    const userMessage = `${message.trim()}\n\n---\nAuthoritative cart for this message (ignore conflicting earlier chat about cart contents):\n${cartStateText}`

    const parsed = await completeChat(systemBlocks, userMessage, historyInput)
    const updatedCart = applyCartActions(cartInput, parsed.actions)

    res.json({
      cart: updatedCart,
      response: parsed.response,
      actions: parsed.actions
    })
  } catch (error) {
    const messageText = error instanceof Error ? error.message : String(error)
    console.error('/chat error:', messageText)
    res.status(502).json({
      error: 'Failed to complete chat request',
      detail: messageText
    })
  }
})

app.listen(PORT, () => {
  console.log(`Ember Bistro API listening on http://localhost:${PORT}`)
})
