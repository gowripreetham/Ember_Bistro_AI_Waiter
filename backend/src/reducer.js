import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const menuData = JSON.parse(readFileSync(join(__dirname, 'menu.json'), 'utf8'))

function buildMenuById(data) {
  const map = new Map()
  for (const category of data.menu) {
    for (const item of category.items) {
      map.set(item.id, item)
    }
  }
  return map
}

const MENU_BY_ID = buildMenuById(menuData)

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

function normalizeCustomizations(customizations) {
  if (!Array.isArray(customizations)) return []

  return customizations
    .filter((c) => c && typeof c.target === 'string' && c.target.trim() !== '')
    .map((c) => ({
      type: c.type === 'addition' ? 'addition' : 'removal',
      target: c.target.trim(),
      price_adjustment:
        c.price_adjustment !== undefined && c.price_adjustment !== null
          ? Number(c.price_adjustment)
          : c.type === 'addition'
            ? 0.5
            : 0
    }))
}

function customizationKey(c) {
  return `${c.type}:${c.target.toLowerCase()}`
}

function mergeCustomizations(existing, incoming) {
  const map = new Map()
  for (const c of normalizeCustomizations(existing)) {
    map.set(customizationKey(c), c)
  }
  for (const c of normalizeCustomizations(incoming)) {
    map.set(customizationKey(c), c)
  }
  return Array.from(map.values())
}

/**
 * Merge new customizations onto existing rows when the model only sends additions.
 * Replace the full list when the model omits prior customizations (removal intent).
 */
function applyCustomizationUpdate(existing, incoming) {
  const prev = normalizeCustomizations(existing)
  const next = normalizeCustomizations(incoming)

  if (next.length === 0) {
    return []
  }

  if (prev.length === 0) {
    return next
  }

  const prevKeys = new Set(prev.map(customizationKey))
  const allIncomingAreNew = next.every((c) => !prevKeys.has(customizationKey(c)))

  if (allIncomingAreNew) {
    return mergeCustomizations(prev, next)
  }

  const nextKeys = new Set(next.map(customizationKey))
  const removed = [...prevKeys].filter((k) => !nextKeys.has(k))

  if (removed.length > 0) {
    return next
  }

  return mergeCustomizations(prev, next)
}

/**
 * Applies model actions to a cart copy. Mutates the working cart array in place
 * while iterating for simplicity.
 */
export function applyCartActions(cart, actions) {
  if (!Array.isArray(actions)) {
    console.warn('applyCartActions: actions is not an array, leaving cart unchanged')
    return cloneCart(cart)
  }

  const next = cloneCart(cart)
  let nextId = getMaxCartId(next)

  for (const action of actions) {
    if (!action || typeof action !== 'object') {
      console.warn('applyCartActions: skipping invalid action entry', action)
      continue
    }

    const type = action.action

    switch (type) {
      case 'clear': {
        next.length = 0
        nextId = 0
        break
      }
      case 'none':
      case 'clarify':
        break
      case 'remove': {
        const idx = rowIndexById(next, action.id)
        if (idx === -1) {
          console.warn(`applyCartActions: remove skipped — no cart row with id ${action.id}`)
          break
        }
        next.splice(idx, 1)
        break
      }
      case 'update_quantity': {
        let qty = Number(action.quantity)
        if (!Number.isFinite(qty)) {
          console.warn('applyCartActions: update_quantity skipped — invalid quantity', action)
          break
        }
        if (qty === 0) {
          const idx = rowIndexById(next, action.id)
          if (idx === -1) {
            console.warn(
              `applyCartActions: update_quantity(0) treated as remove — no cart row with id ${action.id}`
            )
            break
          }
          next.splice(idx, 1)
          break
        }
        const idx = rowIndexById(next, action.id)
        if (idx === -1) {
          console.warn(`applyCartActions: update_quantity skipped — no cart row with id ${action.id}`)
          break
        }
        next[idx].quantity = qty
        break
      }
      case 'update_option': {
        const idx = rowIndexById(next, action.id)
        if (idx === -1) {
          console.warn(`applyCartActions: update_option skipped — no cart row with id ${action.id}`)
          break
        }
        next[idx].option = action.option === undefined ? null : action.option
        break
      }
      case 'update_customization': {
        const idx = rowIndexById(next, action.id)
        if (idx === -1) {
          console.warn(
            `applyCartActions: update_customization skipped — no cart row with id ${action.id}`
          )
          break
        }
        if (!Array.isArray(action.customizations)) {
          console.warn(
            'applyCartActions: update_customization skipped — missing customizations array',
            action
          )
          break
        }
        next[idx].customizations = applyCustomizationUpdate(
          next[idx].customizations,
          action.customizations
        )
        break
      }
      case 'add': {
        const itemId = action.itemId
        const menuItem = MENU_BY_ID.get(itemId)
        if (!menuItem) {
          console.warn(`applyCartActions: add skipped — unknown itemId "${itemId}"`)
          break
        }
        nextId += 1
        const quantity = Number.isFinite(Number(action.quantity)) ? Number(action.quantity) : 1
        const priceFromMenu = menuItem.price
        const price =
          action.price !== undefined && action.price !== null && Number.isFinite(Number(action.price))
            ? Number(action.price)
            : Number(priceFromMenu)

        next.push({
          id: nextId,
          itemId,
          name: action.name || menuItem.name,
          quantity,
          option: action.option === undefined ? null : action.option,
          price,
          customizations: normalizeCustomizations(action.customizations)
        })
        break
      }
      default:
        console.warn(`applyCartActions: unknown action type "${type}", skipping`)
    }
  }

  return next
}
