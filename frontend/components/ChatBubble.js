import { Text, View } from 'react-native'

export default function ChatBubble({ message, isUser }) {
  return (
    <View className={`mb-3 max-w-[88%] ${isUser ? 'self-end' : 'self-start'}`}>
      <View
        className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'rounded-br-md bg-ember'
            : 'rounded-bl-md border border-brown/5 bg-card shadow-card'
        }`}
      >
        <Text
          className={`text-[15px] leading-[22px] ${isUser ? 'text-white' : 'text-brown'}`}
        >
          {message.content ?? message.text}
        </Text>
      </View>
    </View>
  )
}
