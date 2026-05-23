import { formatCartForPrompt } from './formatCart.js'

/** Questions about what's in the cart — answer from cart data, not chat memory. */
export function isCartStatusQuestion(message) {
  const m = String(message || '').toLowerCase()
  return (
    /\b(what'?s?|what is|whats)\b.*\b(cart|order)\b/.test(m) ||
    /\b(how many|anything|something)\b.*\b(cart|order)\b/.test(m) ||
    /\b(cart|order)\b.*\b(have|got|contain|look like)\b/.test(m) ||
    /\bshow\b.*\b(cart|order)\b/.test(m) ||
    /\blist\b.*\b(cart|items)\b/.test(m)
  )
}

export function buildCartStatusReply(cart) {
  if (!Array.isArray(cart) || cart.length === 0) {
    return {
      actions: [{ action: 'none' }],
      response: 'Your cart is empty right now — no items in it.'
    }
  }

  const lines = cart.map((row) => {
    const option = row.option ? `, ${row.option}` : ''
    const qty = row.quantity > 1 ? ` (qty: ${row.quantity})` : ''
    const price = row.price != null ? ` — $${Number(row.price).toFixed(2)} each` : ''
    return `• ${row.name}${option}${qty}${price}`
  })

  return {
    actions: [{ action: 'none' }],
    response: `Here's what's in your cart right now:\n\n${lines.join('\n')}`
  }
}

