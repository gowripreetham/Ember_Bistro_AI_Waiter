/** Strip UI-only fields before sending history to the API. */
export function historyForApi(chatHistory) {
  if (!Array.isArray(chatHistory)) return []

  return chatHistory.map(({ role, content }) => ({
    role,
    content
  }))
}

export const CART_CLEARED_MESSAGE = {
  role: 'assistant',
  content: 'Cart cleared! What would you like to order?'
}

export const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Welcome in. I'm Ember — I'll be helping you tonight. Tell me what you're in the mood for, or browse the menu and I'll handle the rest."
}
