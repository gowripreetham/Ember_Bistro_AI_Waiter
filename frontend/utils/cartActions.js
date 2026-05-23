function cloneCart(cart) {
  return JSON.parse(JSON.stringify(cart))
}

function getMaxCartId(cart) {
  return cart.reduce((max, row) => {
    const n = Number(row.id)
    if (!Number.isFinite(n)) return max
    return Math.max(max, n)
  }, 0)
}

function rowIndexById(cart, id) {
  const want = Number(id)
  return cart.findIndex((row) => Number(row.id) === want)
}

function customizationKey(c) {
  if (!c || !c.target) return ''
  return `${c.type}:${String(c.target).toLowerCase()}`
}

function sameCustomizations(a, b) {
  const norm = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return ''
    return [...arr].map(customizationKey).sort().join('|')
  }
  return norm(a) === norm(b)
}

/** Match same menu line: itemId + option + customizations (mirrors backend add vs update_quantity). */
function findMatchingRowIndex(cart, itemId, option, customizations = []) {
  const wantOption = option === undefined ? null : option
  return cart.findIndex(
    (row) =>
      row.itemId === itemId &&
      (row.option ?? null) === wantOption &&
      sameCustomizations(row.customizations, customizations)
  )
}

/**
 * Add a menu item directly to the cart.
 * Returns needsOption: true when the item has options but none was chosen.
 */
export function addMenuItemToCart(cart, menuItem, { option = null, quantity = 1, customizations = [] } = {}) {
  const hasOptions = Array.isArray(menuItem.options) && menuItem.options.length > 0

  if (hasOptions && (option === null || option === undefined || option === '')) {
    return { cart, needsOption: true, added: false }
  }

  const next = cloneCart(cart)
  const qty = Number.isFinite(Number(quantity)) ? Number(quantity) : 1
  const resolvedOption = hasOptions ? option : null
  const idx = findMatchingRowIndex(next, menuItem.id, resolvedOption, customizations)

  if (idx >= 0) {
    next[idx].quantity = (Number(next[idx].quantity) || 0) + qty
    return { cart: next, needsOption: false, added: true, merged: true }
  }

  const nextId = getMaxCartId(next) + 1
  next.push({
    id: nextId,
    itemId: menuItem.id,
    name: menuItem.name,
    quantity: qty,
    option: resolvedOption,
    price: Number(menuItem.price),
    customizations: Array.isArray(customizations) ? customizations : []
  })

  return { cart: next, needsOption: false, added: true, merged: false }
}

/** Set quantity for a cart row. Removes the row if quantity is 0 or less. */
export function setCartRowQuantity(cart, rowId, quantity) {
  const next = cloneCart(cart)
  const idx = rowIndexById(next, rowId)
  if (idx === -1) return cart

  const qty = Number(quantity)
  if (!Number.isFinite(qty) || qty <= 0) {
    next.splice(idx, 1)
    return next
  }

  next[idx].quantity = qty
  return next
}

export function removeCartRow(cart, rowId) {
  const next = cloneCart(cart)
  const idx = rowIndexById(next, rowId)
  if (idx === -1) return cart
  next.splice(idx, 1)
  return next
}

export function clearCartRows() {
  return []
}
