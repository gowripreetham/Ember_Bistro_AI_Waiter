/** User-facing message for chat/API failures */
export function friendlyChatError(raw) {
  const detail = String(raw ?? '').trim()
  if (!detail) return 'Something went wrong. Please try again.'

  if (/overloaded|529|503|rate.?limit|busy right now/i.test(detail)) {
    return 'The kitchen is busy right now — please wait a few seconds and try again.'
  }

  if (/timed out|timeout|network request failed/i.test(detail)) {
    return 'Could not reach the kitchen. Check your connection and reload the app.'
  }

  if (/JSON|position \d+|Unterminated|too large/i.test(detail)) {
    return 'That message was too large. Try fewer items or use the Menu tab.'
  }

  if (detail.includes('{') && detail.includes('error')) {
    return 'The kitchen is busy right now — please wait a few seconds and try again.'
  }

  if (detail.length > 120) {
    return 'Something went wrong. Please try again in a moment.'
  }

  return detail
}
