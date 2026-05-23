export function customizationTotal(customizations) {
  if (!Array.isArray(customizations)) return 0
  return customizations.reduce((sum, c) => sum + (Number(c.price_adjustment) || 0), 0)
}

export function lineTotal(row) {
  const unit = (Number(row.price) || 0) + customizationTotal(row.customizations)
  return unit * (Number(row.quantity) || 1)
}

export function cartTotal(cart) {
  if (!Array.isArray(cart)) return 0
  return cart.reduce((sum, row) => sum + lineTotal(row), 0)
}

export function formatMoney(amount) {
  return `$${amount.toFixed(2)}`
}

export function formatCustomizationLabel(customization) {
  if (!customization) return ''
  if (customization.type === 'removal') {
    return `No ${customization.target}`
  }
  if (customization.type === 'addition') {
    return `Extra ${customization.target}`
  }
  return customization.target
}

/** Human-readable customization string for cart rows and summaries. */
export function formatCustomizationsList(customizations) {
  if (!Array.isArray(customizations) || customizations.length === 0) {
    return null
  }
  return customizations.map(formatCustomizationLabel).join(' · ')
}

/** One-line cart preview: name, option, customizations. */
export function formatCartLineSummary(row) {
  const qty = row.quantity > 1 ? `${row.quantity}× ` : ''
  let line = `${qty}${row.name}`
  if (row.option) {
    line += ` (${row.option})`
  }
  const customizations = formatCustomizationsList(row.customizations)
  if (customizations) {
    line += ` — ${customizations}`
  }
  return line
}
