function formatCustomizations(customizations) {
  if (!Array.isArray(customizations) || customizations.length === 0) {
    return 'none'
  }
  return customizations
    .map((c) => {
      if (c.type === 'removal') {
        return `no ${c.target}`
      }
      if (c.type === 'addition') {
        return `extra ${c.target}`
      }
      return `${c.type} ${c.target}`
    })
    .join(', ')
}

/**
 * Formats the cart array into the same style used in AI test fixtures so the model
 * sees a consistent CURRENT CART section.
 */
export function formatCartForPrompt(cart) {
  if (!Array.isArray(cart) || cart.length === 0) {
    return 'Cart is empty.'
  }

  const lines = cart.map((row) => {
    const id = row.id
    const itemId = row.itemId
    const name = row.name
    const quantity = row.quantity
    const option = row.option === undefined || row.option === null ? 'null' : row.option
    const price = row.price
    const cust = formatCustomizations(row.customizations)
    return `- id: ${id} | itemId: ${itemId} | name: ${name} | quantity: ${quantity} | option: ${option} | price: ${price} | customizations: ${cust}`
  })

  return `Cart has:\n${lines.join('\n')}`
}
