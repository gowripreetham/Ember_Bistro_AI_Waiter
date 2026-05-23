import Constants from 'expo-constants'
import { NativeModules, Platform } from 'react-native'
import { friendlyChatError } from './utils/friendlyError'

const CHAT_TIMEOUT_MS = 60_000

function hostFromUri(uri) {
  if (!uri || typeof uri !== 'string') return null
  const host = uri.split(':')[0]
  return host ? `http://${host}` : null
}

/**
 * Resolve API base URL at request time.
 * Uses Expo dev-server host (tunnel/LAN) so cellular works without a separate API tunnel.
 */
export function getApiBaseUrl() {
  const fromExpo =
    hostFromUri(Constants.expoConfig?.hostUri) ??
    hostFromUri(Constants.expoGoConfig?.debuggerHost) ??
    hostFromUri(Constants.manifest2?.extra?.expoGo?.debuggerHost) ??
    hostFromUri(Constants.manifest?.debuggerHost)

  if (fromExpo) return fromExpo

  const scriptURL = NativeModules?.SourceCode?.scriptURL
  if (scriptURL) {
    const match = scriptURL.match(/https?:\/\/([^/]+)/)
    if (match) return `http://${match[1]}`
  }

  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '')
  if (fromEnv) return fromEnv

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000'
  }

  return 'http://localhost:3000'
}

export async function sendChat(message, cart, history = []) {
  const apiBase = getApiBaseUrl()
  console.log('API_BASE_URL:', apiBase)
  console.log('expo hostUri:', Constants.expoConfig?.hostUri)
  console.log('debuggerHost:', Constants.expoGoConfig?.debuggerHost)
  console.log('SENDING TO BACKEND:', JSON.stringify({ message, cart, history }, null, 2))

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS)

  let response
  try {
    response = await fetch(`${apiBase}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, cart, history }),
      signal: controller.signal
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(
        `Request timed out (${apiBase}). Restart Expo with --tunnel and reload the app.`
      )
    }
    throw new Error(
      `Network request failed (${apiBase}). Restart Expo with --tunnel and reload the app.`
    )
  } finally {
    clearTimeout(timeoutId)
  }

  let body
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const detail = body?.detail || body?.error || response.statusText
    throw new Error(friendlyChatError(detail || `Request failed (${response.status})`))
  }

  return body
}
