import { useCallback, useEffect, useRef } from 'react'
import {
  ActivityIndicator,
  FlatList,
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TextInput,
  View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import ChatBubble from './ChatBubble'

const INPUT_ACCESSORY_ID = 'ember-chat-input-accessory'

function ClarifyOptions({ clarify, onSelect, disabled }) {
  if (!clarify?.options?.length) return null

  return (
    <View className="mb-3 flex-row flex-wrap gap-2 self-start">
      {clarify.options.map((option) => (
        <Pressable
          key={option}
          onPress={() => {
            Keyboard.dismiss()
            onSelect(option)
          }}
          disabled={disabled}
          className="rounded-full border border-ember/30 bg-ember/10 px-4 py-2 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-ember-dark">{option}</Text>
        </Pressable>
      ))}
    </View>
  )
}

function KeyboardDoneBar() {
  if (Platform.OS !== 'ios') return null

  return (
    <InputAccessoryView nativeID={INPUT_ACCESSORY_ID}>
      <View className="flex-row items-center justify-end border-t border-brown/10 bg-card px-4 py-2">
        <Pressable
          onPress={Keyboard.dismiss}
          className="rounded-lg bg-ember/10 px-4 py-2 active:opacity-80"
        >
          <Text className="text-base font-semibold text-ember">Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  )
}

export default function ChatBox({
  chatHistory,
  loading,
  inputValue,
  onChangeInput,
  onSend,
  onClarifySelect,
  onInputFocus
}) {
  const listRef = useRef(null)
  const insets = useSafeAreaInsets()

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true })
    })
  }, [])

  useEffect(() => {
    scrollToEnd()
  }, [chatHistory.length, loading, scrollToEnd])

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setTimeout(scrollToEnd, 80)
      }
    )
    return () => showSub.remove()
  }, [scrollToEnd])

  const handleSend = () => {
    onSend()
    setTimeout(scrollToEnd, 100)
  }

  const renderItem = ({ item, index }) => {
    const isUser = item.role === 'user'
    const isLastAssistant =
      !isUser && index === chatHistory.length - 1 && !loading && item.clarify

    return (
      <View>
        <ChatBubble message={item} isUser={isUser} />
        {isLastAssistant ? (
          <ClarifyOptions
            clarify={item.clarify}
            onSelect={onClarifySelect}
            disabled={loading}
          />
        ) : null}
      </View>
    )
  }

  return (
    <View className="min-h-0 flex-1 bg-cream">
      <KeyboardDoneBar />

      <View className="min-h-0 flex-1 px-4 pt-3">
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-xs font-semibold uppercase tracking-widest text-ember">
            Chat with Ember
          </Text>
          <Pressable
            onPress={Keyboard.dismiss}
            hitSlop={8}
            className="rounded-full bg-brown/5 px-3 py-1"
          >
            <Text className="text-xs font-medium text-brown-muted">Hide keyboard</Text>
          </Pressable>
        </View>
        <FlatList
          ref={listRef}
          data={chatHistory}
          keyExtractor={(item, index) => `${index}-${item.role}-${item.content.slice(0, 24)}`}
          renderItem={renderItem}
          showsVerticalScrollIndicator
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 16, flexGrow: 1 }}
          onContentSizeChange={scrollToEnd}
          onLayout={scrollToEnd}
          ListEmptyComponent={
            <Text className="py-6 text-center text-sm text-brown-muted">
              Say hello to start ordering.
            </Text>
          }
          ListFooterComponent={
            loading ? (
              <View className="mb-2 flex-row items-center self-start rounded-2xl border border-brown/5 bg-card px-4 py-3 shadow-card">
                <ActivityIndicator size="small" color="#C4432B" />
                <Text className="ml-2 text-sm text-brown-muted">Ember is thinking…</Text>
              </View>
            ) : null
          }
        />
      </View>

      <View
        className="border-t border-brown/10 bg-card px-4 pt-2"
        style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      >
        <View className="flex-row items-end gap-2">
          <TextInput
            className="max-h-24 min-h-[44px] flex-1 rounded-2xl border border-brown/10 bg-cream px-4 py-3 text-base text-brown"
            placeholder="Ask Ember to add, change, or remove items…"
            placeholderTextColor="#5C403399"
            value={inputValue}
            onChangeText={onChangeInput}
            onFocus={onInputFocus}
            editable={!loading}
            multiline
            returnKeyType="send"
            blurOnSubmit={false}
            enablesReturnKeyAutomatically
            inputAccessoryViewID={Platform.OS === 'ios' ? INPUT_ACCESSORY_ID : undefined}
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            disabled={loading || !inputValue.trim()}
            className={`mb-0.5 h-11 min-w-[72px] items-center justify-center rounded-2xl px-4 ${
              loading || !inputValue.trim() ? 'bg-brown/20' : 'bg-ember'
            }`}
          >
            <Text className="text-base font-bold text-white">Send</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}
