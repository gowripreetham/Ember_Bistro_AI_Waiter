import { useEffect, useRef } from 'react'
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { formatCustomizationsList, formatMoney, lineTotal } from '../utils/cart'

const SCREEN_HEIGHT = Dimensions.get('window').height

function formatOrderLineName(row) {
  const qty = row.quantity > 1 ? `${row.quantity}× ` : ''
  const option = row.option ? ` (${row.option})` : ''
  return `${qty}${row.name}${option}`
}

export default function OrderSuccessModal({ visible, orderNumber, items, total, onDone }) {
  const insets = useSafeAreaInsets()
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0)
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true
      }).start()
    }
  }, [visible, fadeAnim])

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onDone}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(44, 24, 16, 0.55)',
          justifyContent: 'center',
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 20
        }}
      >
        <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
          <View
            style={{
              width: '100%',
              backgroundColor: '#FFFFFF',
              borderRadius: 24,
              overflow: 'hidden'
            }}
          >
            {/* Scrollable body — header + items + total */}
            <ScrollView
              style={{ maxHeight: SCREEN_HEIGHT * 0.52 }}
              contentContainerStyle={{
                paddingHorizontal: 24,
                paddingTop: 28,
                paddingBottom: 20
              }}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <View style={{ alignItems: 'center', marginBottom: 24 }}>
                <Text style={{ fontSize: 44 }}>🎉</Text>
                <Text
                  style={{
                    marginTop: 14,
                    fontSize: 24,
                    fontWeight: '700',
                    color: '#2C1810',
                    textAlign: 'center'
                  }}
                >
                  Order placed!
                </Text>
                <Text
                  style={{
                    marginTop: 6,
                    fontSize: 16,
                    fontWeight: '600',
                    color: '#C4432B'
                  }}
                >
                  Order #{orderNumber}
                </Text>
              </View>

              <Text
                style={{
                  marginBottom: 14,
                  fontSize: 12,
                  fontWeight: '600',
                  letterSpacing: 1,
                  color: '#C4432B'
                }}
              >
                YOUR ORDER
              </Text>

              {items.map((row) => {
                const customizations = formatCustomizationsList(row.customizations)
                return (
                  <View
                    key={row.id}
                    style={{
                      marginBottom: 12,
                      padding: 14,
                      backgroundColor: '#FAF6F0',
                      borderRadius: 14
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text
                        style={{
                          flex: 1,
                          marginRight: 12,
                          fontSize: 16,
                          fontWeight: '600',
                          color: '#2C1810',
                          lineHeight: 22
                        }}
                      >
                        {formatOrderLineName(row)}
                      </Text>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: '#2C1810' }}>
                        {formatMoney(lineTotal(row))}
                      </Text>
                    </View>
                    {customizations ? (
                      <Text
                        style={{
                          marginTop: 8,
                          fontSize: 14,
                          color: '#5C4033',
                          lineHeight: 20
                        }}
                      >
                        {customizations}
                      </Text>
                    ) : null}
                  </View>
                )
              })}

              <View
                style={{
                  marginTop: 16,
                  paddingTop: 18,
                  borderTopWidth: 1,
                  borderTopColor: 'rgba(44, 24, 16, 0.12)'
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 12
                  }}
                >
                  <Text style={{ fontSize: 16, color: '#5C4033' }}>Total</Text>
                  <Text style={{ fontSize: 22, fontWeight: '700', color: '#2C1810' }}>
                    {formatMoney(total)}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 15,
                    lineHeight: 22,
                    color: '#5C4033',
                    textAlign: 'center'
                  }}
                >
                  Your order will be ready in 25–30 minutes
                </Text>
              </View>
            </ScrollView>

            {/* Done — always pinned below scroll, never clipped */}
            <View
              style={{
                paddingHorizontal: 24,
                paddingTop: 16,
                paddingBottom: 24,
                borderTopWidth: 1,
                borderTopColor: 'rgba(44, 24, 16, 0.08)',
                backgroundColor: '#FFFFFF'
              }}
            >
              <Pressable
                onPress={onDone}
                style={{
                  backgroundColor: '#C4432B',
                  borderRadius: 16,
                  paddingVertical: 17,
                  alignItems: 'center'
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700' }}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  )
}
