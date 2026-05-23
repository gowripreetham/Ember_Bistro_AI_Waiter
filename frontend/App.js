import './global.css'

import { useCallback, useRef, useState } from 'react'
import { Keyboard, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'

import { sendChat } from './api'
import CartPanel from './components/CartPanel'
import ChatBox from './components/ChatBox'
import MenuList from './components/MenuList'
import OptionPickerModal from './components/OptionPickerModal'
import TabBar from './components/TabBar'
import menuData from './data/menu.json'
import {
  addMenuItemToCart,
  clearCartRows,
  removeCartRow,
  setCartRowQuantity
} from './utils/cartActions'
import {
  CART_CLEARED_MESSAGE,
  historyForApi,
  WELCOME_MESSAGE
} from './utils/chatHistory'

function findClarifyAction(actions) {
  if (!Array.isArray(actions)) return null
  return actions.find((a) => a.action === 'clarify') || null
}

function cartWasCleared(actions) {
  return Array.isArray(actions) && actions.some((a) => a.action === 'clear')
}

/** True when the model returned cart-mutating actions (not none/clarify only). */
function actionsChangeCart(actions) {
  if (!Array.isArray(actions)) return false
  return actions.some(
    (a) => a && typeof a.action === 'string' && a.action !== 'none' && a.action !== 'clarify'
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('menu')

  const [cart, setCart] = useState([])
  const cartRef = useRef(cart)
  cartRef.current = cart
  const cartCount = cart.reduce((n, row) => n + (row.quantity || 0), 0)

  const [chatHistory, setChatHistory] = useState([WELCOME_MESSAGE])
  const chatHistoryRef = useRef(chatHistory)
  chatHistoryRef.current = chatHistory

  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const loadingRef = useRef(loading)
  loadingRef.current = loading

  const [cartModalOpen, setCartModalOpen] = useState(false)
  const [optionPickerItem, setOptionPickerItem] = useState(null)

  const runChat = useCallback(
    async (message, { switchToChat = false } = {}) => {
      const trimmed = message?.trim()
      if (!trimmed || loadingRef.current) return

      if (switchToChat) {
        setActiveTab('chat')
      }

      const historySnapshot = historyForApi(chatHistoryRef.current)

      setLoading(true)

      try {
        const result = await sendChat(trimmed, cartRef.current, historySnapshot)

        if (actionsChangeCart(result.actions)) {
          setCart(result.cart ?? cartRef.current)
        }

        const clarify = findClarifyAction(result.actions)
        const assistantEntry = {
          role: 'assistant',
          content: result.response || 'Done!',
          ...(clarify
            ? { clarify: { question: clarify.question, options: clarify.options || [] } }
            : {})
        }

        if (cartWasCleared(result.actions)) {
          setChatHistory([
            { role: 'user', content: trimmed },
            CART_CLEARED_MESSAGE
          ])
        } else {
          setChatHistory((prev) => [
            ...prev,
            { role: 'user', content: trimmed },
            assistantEntry
          ])
        }

        if (clarify) {
          setActiveTab('chat')
        }
      } catch (error) {
        let detail = error instanceof Error ? error.message : 'Something went wrong.'
        if (/JSON|position \d+|Unterminated/i.test(detail)) {
          detail =
            'That order was too large for one message. Clear the cart or add items in smaller groups (or use the Menu tab).'
        }
        setChatHistory((prev) => [
          ...prev,
          { role: 'user', content: trimmed },
          {
            role: 'assistant',
            content: `Sorry, I couldn't reach the kitchen (${detail}).`
          }
        ])
        setActiveTab('chat')
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const handleSend = useCallback(() => {
    const text = inputValue.trim()
    if (!text) return
    setInputValue('')
    runChat(text)
  }, [inputValue, runChat])

  const addItemToCart = useCallback((item, option = null) => {
    const result = addMenuItemToCart(cartRef.current, item, { option })
    if (result.needsOption) {
      setOptionPickerItem(item)
      return
    }
    setOptionPickerItem(null)
    setCart(result.cart)
  }, [])

  const handleMenuItemPress = useCallback(
    (item) => {
      Keyboard.dismiss()
      setCartModalOpen(false)
      addItemToCart(item)
    },
    [addItemToCart]
  )

  const handleOptionSelect = useCallback(
    (option) => {
      if (!optionPickerItem) return
      const result = addMenuItemToCart(cartRef.current, optionPickerItem, { option })
      setCart(result.cart)
      setOptionPickerItem(null)
    },
    [optionPickerItem]
  )

  const handleIncrease = useCallback((row) => {
    setCart((prev) => setCartRowQuantity(prev, row.id, row.quantity + 1))
  }, [])

  const handleDecrease = useCallback((row) => {
    if (row.quantity <= 1) {
      setCart((prev) => removeCartRow(prev, row.id))
    } else {
      setCart((prev) => setCartRowQuantity(prev, row.id, row.quantity - 1))
    }
  }, [])

  const handleRemove = useCallback((row) => {
    setCart((prev) => removeCartRow(prev, row.id))
  }, [])

  const handleClear = useCallback(() => {
    setCart(clearCartRows())
  }, [])

  const handleOrderComplete = useCallback(() => {
    setCart([])
    setChatHistory([WELCOME_MESSAGE])
    setCartModalOpen(false)
    setActiveTab('chat')
  }, [])

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-cream" edges={['top']}>
        <StatusBar style="dark" />

        <View className="border-b border-brown/10 px-5 pb-3 pt-1">
          <Text className="text-3xl font-bold tracking-tight text-brown">
            {menuData.restaurant.name}
          </Text>
          <Text className="mt-0.5 text-sm font-medium text-ember">
            {menuData.restaurant.tagline}
          </Text>
        </View>

        <TabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          cartCount={cartCount}
          loading={loading}
        />

        <CartPanel
          cart={cart}
          expanded={cartModalOpen}
          onExpandedChange={setCartModalOpen}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
          onRemove={handleRemove}
          onClear={handleClear}
          onOrderComplete={handleOrderComplete}
          loading={loading}
        />

        <OptionPickerModal
          item={optionPickerItem}
          visible={optionPickerItem != null}
          onSelect={handleOptionSelect}
          onClose={() => setOptionPickerItem(null)}
        />

        <KeyboardAvoidingView
          className="min-h-0 flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View className="min-h-0 flex-1">
            {activeTab === 'menu' ? (
              <MenuList onItemPress={handleMenuItemPress} disabled={false} />
            ) : (
              <ChatBox
                chatHistory={chatHistory}
                loading={loading}
                inputValue={inputValue}
                onChangeInput={setInputValue}
                onSend={handleSend}
                onClarifySelect={(option) => runChat(option)}
                onInputFocus={() => setCartModalOpen(false)}
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
