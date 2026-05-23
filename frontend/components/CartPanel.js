import { useState } from 'react'
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  cartTotal,
  formatCartLineSummary,
  formatCustomizationsList,
  formatMoney,
  lineTotal
} from '../utils/cart'
import OrderSuccessModal from './OrderSuccessModal'

const SCREEN_HEIGHT = Dimensions.get('window').height

function generateOrderNumber() {
  return String(1000 + Math.floor(Math.random() * 9000))
}

function CartRow({ row, onIncrease, onDecrease, onRemove, disabled }) {
  const optionLabel = row.option ? ` · ${row.option}` : ''
  const customizations = formatCustomizationsList(row.customizations)

  return (
    <View className="mb-3 rounded-xl border border-brown/5 bg-cream px-3 py-3">
      <View className="flex-row items-start justify-between">
        <View className="mr-2 flex-1">
          <Text className="text-[15px] font-semibold text-brown">
            {row.name}
            {optionLabel}
            {row.quantity > 1 ? ` × ${row.quantity}` : ''}
          </Text>
          {customizations ? (
            <View className="mt-1.5 rounded-lg bg-card px-2 py-1.5">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-ember">
                Customizations
              </Text>
              <Text className="mt-0.5 text-sm leading-5 text-brown-muted">{customizations}</Text>
            </View>
          ) : null}
          <Text className="mt-1.5 text-sm font-semibold text-ember">{formatMoney(lineTotal(row))}</Text>
        </View>
        <Pressable
          onPress={() => onRemove(row)}
          disabled={disabled}
          hitSlop={8}
          className="h-8 w-8 items-center justify-center rounded-full bg-brown/5"
        >
          <Text className="text-base font-bold text-brown-muted">×</Text>
        </Pressable>
      </View>
      <View className="mt-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => onDecrease(row)}
            disabled={disabled}
            className="h-9 w-9 items-center justify-center rounded-full border border-brown/10 bg-card"
          >
            <Text className="text-lg font-semibold text-brown">−</Text>
          </Pressable>
          <Text className="mx-4 min-w-[24px] text-center text-base font-semibold text-brown">
            {row.quantity}
          </Text>
          <Pressable
            onPress={() => onIncrease(row)}
            disabled={disabled}
            className="h-9 w-9 items-center justify-center rounded-full border border-ember/20 bg-ember/10"
          >
            <Text className="text-lg font-semibold text-ember">+</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}

export default function CartPanel({
  cart,
  onIncrease,
  onDecrease,
  onRemove,
  onClear,
  onOrderComplete,
  loading,
  expanded,
  onExpandedChange
}) {
  const insets = useSafeAreaInsets()
  const total = cartTotal(cart)
  const count = cart.reduce((n, row) => n + (row.quantity || 0), 0)
  const hasItems = cart.length > 0

  const [successVisible, setSuccessVisible] = useState(false)
  const [orderSnapshot, setOrderSnapshot] = useState(null)

  const preview =
    cart.length > 0
      ? cart
          .slice(0, 2)
          .map((r) => formatCartLineSummary(r))
          .join(' · ')
      : null

  const handlePlaceOrder = () => {
    if (!hasItems || loading) return

    setOrderSnapshot({
      items: cart.map((row) => ({ ...row })),
      total,
      orderNumber: generateOrderNumber()
    })
    onExpandedChange?.(false)
    setSuccessVisible(true)
  }

  const handleDone = () => {
    setSuccessVisible(false)
    setOrderSnapshot(null)
    onOrderComplete?.()
  }

  return (
    <>
      <Pressable
        onPress={() => onExpandedChange?.(true)}
        className="border-t border-brown/10 bg-card px-4 py-2.5"
      >
        <View className="flex-row items-center justify-between">
          <View className="mr-2 flex-1">
            <View className="flex-row items-center">
              <Text className="text-base font-bold text-brown">Cart</Text>
              {loading ? (
                <ActivityIndicator size="small" color="#C4432B" style={{ marginLeft: 8 }} />
              ) : (
                <Text className="ml-2 text-sm text-brown-muted">
                  {count} {count === 1 ? 'item' : 'items'}
                </Text>
              )}
            </View>
            {preview ? (
              <Text className="mt-0.5 text-xs text-brown-muted" numberOfLines={1}>
                {preview}
                {cart.length > 2 ? '…' : ''}
              </Text>
            ) : null}
          </View>
          <View className="flex-row items-center">
            <Text className="mr-3 text-base font-bold text-ember">{formatMoney(total)}</Text>
            <Text className="text-sm font-semibold text-ember">View ▾</Text>
          </View>
        </View>
      </Pressable>

      <Modal
        visible={expanded}
        animationType="slide"
        transparent
        onRequestClose={() => onExpandedChange?.(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.45)'
            }}
            onPress={() => onExpandedChange?.(false)}
          />
          <View
            style={{
              width: '100%',
              maxHeight: SCREEN_HEIGHT * 0.78,
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingBottom: Math.max(insets.bottom, 16)
            }}
          >
            <View className="items-center pt-2">
              <View className="h-1 w-10 rounded-full bg-brown/20" />
            </View>

            <View className="flex-row items-center justify-between border-b border-brown/10 px-4 py-3">
              <Text className="text-lg font-bold text-brown">Your cart</Text>
              <Pressable
                onPress={() => onExpandedChange?.(false)}
                hitSlop={12}
                className="rounded-full bg-brown/5 px-3 py-1.5"
              >
                <Text className="text-sm font-semibold text-brown-muted">Close</Text>
              </Pressable>
            </View>

            {cart.length === 0 ? (
              <View className="items-center px-4 py-10">
                <Text className="text-center text-sm text-brown-muted">
                  Your cart is empty. Tap a menu item or chat with Ember to order.
                </Text>
              </View>
            ) : (
              <>
                <ScrollView
                  style={{ maxHeight: SCREEN_HEIGHT * 0.42 }}
                  contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator
                >
                  {cart.map((row) => (
                    <CartRow
                      key={row.id}
                      row={row}
                      onIncrease={onIncrease}
                      onDecrease={onDecrease}
                      onRemove={onRemove}
                      disabled={loading}
                    />
                  ))}
                </ScrollView>

                <View className="border-t border-brown/5 px-4 pt-3">
                  <View className="mb-3 flex-row items-center justify-between">
                    <Pressable
                      onPress={onClear}
                      disabled={loading}
                      className="rounded-full px-2 py-1 active:opacity-80"
                    >
                      <Text className="text-sm font-semibold text-ember">Clear cart</Text>
                    </Pressable>
                    <Text className="text-lg font-bold text-brown">Total {formatMoney(total)}</Text>
                  </View>

                  <Pressable
                    onPress={handlePlaceOrder}
                    disabled={!hasItems || loading}
                    className={`mb-1 w-full items-center rounded-2xl py-4 ${
                      hasItems && !loading ? 'bg-ember active:opacity-90' : 'bg-brown/20'
                    }`}
                  >
                    <Text
                      className={`text-base font-bold ${
                        hasItems && !loading ? 'text-white' : 'text-brown-muted'
                      }`}
                    >
                      Place Order • {formatMoney(total)}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <OrderSuccessModal
        visible={successVisible}
        orderNumber={orderSnapshot?.orderNumber}
        items={orderSnapshot?.items ?? []}
        total={orderSnapshot?.total ?? 0}
        onDone={handleDone}
      />
    </>
  )
}
