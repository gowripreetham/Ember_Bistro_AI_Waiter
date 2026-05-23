import { Modal, Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { formatMoney } from '../utils/cart'

export default function OptionPickerModal({ item, visible, onSelect, onClose }) {
  const insets = useSafeAreaInsets()

  if (!item) return null

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        className="flex-1 justify-end bg-black/45"
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="rounded-t-3xl bg-card px-4 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 20) }}
        >
          <Text className="text-lg font-bold text-brown">{item.name}</Text>
          <Text className="mt-1 text-sm text-brown-muted">Choose an option</Text>
          <Text className="mt-0.5 text-sm font-semibold text-ember">{formatMoney(item.price)}</Text>

          <View className="mt-4 gap-2">
            {item.options.map((option) => (
              <Pressable
                key={option}
                onPress={() => onSelect(option)}
                className="rounded-xl border border-ember/25 bg-ember/10 px-4 py-3 active:opacity-80"
              >
                <Text className="text-center text-base font-semibold text-ember-dark">{option}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onClose} className="mt-3 items-center py-2">
            <Text className="text-sm font-semibold text-brown-muted">Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
