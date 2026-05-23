import { Pressable, Text, View } from 'react-native'

const TABS = [
  { id: 'menu', label: 'Menu' },
  { id: 'chat', label: 'Chat' }
]

export default function TabBar({ activeTab, onTabChange, cartCount, loading }) {
  return (
    <View className="flex-row border-b border-brown/10 bg-card px-3">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id
        const showBadge = tab.id === 'chat' && (cartCount > 0 || loading)

        return (
          <Pressable
            key={tab.id}
            onPress={() => onTabChange(tab.id)}
            className={`relative mx-1 flex-1 items-center border-b-2 py-3.5 ${
              isActive ? 'border-ember' : 'border-transparent'
            }`}
          >
            <Text
              className={`text-base ${
                isActive ? 'font-bold text-ember' : 'font-medium text-brown-muted'
              }`}
            >
              {tab.label}
            </Text>
            {showBadge && tab.id === 'chat' ? (
              <View className="absolute right-4 top-2 min-w-[18px] items-center justify-center rounded-full bg-ember px-1.5 py-0.5">
                <Text className="text-[10px] font-bold text-white">
                  {loading ? '…' : cartCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}
