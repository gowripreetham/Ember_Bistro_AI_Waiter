import { Pressable, ScrollView, Text, View } from 'react-native'
import menuData from '../data/menu.json'
import { formatMoney } from '../utils/cart'

export default function MenuList({ onItemPress, disabled }) {
  return (
    <View className="flex-1 bg-cream">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-4 pb-6 pt-3"
      >
        {menuData.menu.map((section) => (
          <View key={section.category} className="mb-4">
            <Text className="mb-2 text-sm font-bold text-brown">{section.category}</Text>
            {section.items.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => onItemPress(item)}
                disabled={disabled}
                className={`mb-2 rounded-2xl border border-brown/5 bg-card p-4 shadow-card active:opacity-90 ${
                  disabled ? 'opacity-50' : ''
                }`}
              >
                <View className="flex-row items-start justify-between">
                  <View className="mr-3 flex-1">
                    <Text className="text-base font-semibold text-brown">{item.name}</Text>
                    <Text className="mt-1 text-sm leading-5 text-brown-muted">
                      {item.description}
                    </Text>
                    {item.options?.length ? (
                      <Text className="mt-2 text-xs text-ember">
                        Options: {item.options.join(', ')}
                      </Text>
                    ) : null}
                  </View>
                  <Text className="text-base font-bold text-ember">
                    {formatMoney(item.price)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
