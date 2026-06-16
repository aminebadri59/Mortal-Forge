import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import { supabase } from './lib/supabase'

type Message = { role: 'user' | 'assistant'; content: string }

export default function AICoach({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hey warrior 💪 I'm your Mortal Forge coach. Ask me anything about your training, nutrition, or recovery." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim()) return
    const userMessage = input.trim()
    setInput('')
    setLoading(true)

    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }]
    setMessages(newMessages)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      const { data: sessions } = await supabase
        .from('workout_sessions')
        .select('started_at, sleep_hours, energy_level, soreness_level')
        .eq('user_id', user?.id)
        .order('started_at', { ascending: false })
        .limit(3)

      const context = sessions?.length
        ? `User's last ${sessions.length} sessions: ${JSON.stringify(sessions)}`
        : 'No workout history yet.'

      const { data, error } = await supabase.functions.invoke('ai-coach', {
        body: {
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          context,
        }
      })

      if (error) throw error

      setMessages(prev => [...prev, { role: 'assistant', content: data?.reply || 'Something went wrong.' }])
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err?.message || JSON.stringify(err)}` }])
    }

    setLoading(false)
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={120}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>AI COACH</Text>
          <Text style={styles.subtitle}>Powered by Claude</Text>
        </View>
      </View>

      <ScrollView style={styles.messages} contentContainerStyle={{ paddingBottom: 20 }}>
        {messages.map((msg, i) => (
          <View key={i} style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            {msg.role === 'assistant' && <Text style={styles.bubbleLabel}>COACH</Text>}
            <Text style={styles.bubbleText}>{msg.content}</Text>
          </View>
        ))}
        {loading && (
          <View style={styles.aiBubble}>
            <Text style={styles.bubbleLabel}>COACH</Text>
            <Text style={styles.bubbleText}>Thinking...</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ask your coach..."
          placeholderTextColor="#666"
          value={input}
          onChangeText={setInput}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={loading}>
          <Text style={styles.sendText}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111', paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16, gap: 16 },
  back: { color: '#e85d24', fontSize: 16 },
  title: { color: '#ffffff', fontSize: 22, fontWeight: '900', letterSpacing: 3 },
  subtitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 1, marginTop: 2 },
  messages: { flex: 1, paddingHorizontal: 20 },
  bubble: { borderRadius: 16, padding: 14, marginBottom: 12, maxWidth: '85%' },
  userBubble: { backgroundColor: '#e85d24', alignSelf: 'flex-end' },
  aiBubble: { backgroundColor: '#1e1e1e', alignSelf: 'flex-start', borderWidth: 1, borderColor: '#333333' },
  bubbleLabel: { color: '#aaaaaa', fontSize: 9, letterSpacing: 2, marginBottom: 6 },
  bubbleText: { color: '#ffffff', fontSize: 15, lineHeight: 22 },
  inputRow: { flexDirection: 'row', padding: 16, gap: 12, alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: '#1e1e1e' },
  input: { flex: 1, backgroundColor: '#1e1e1e', color: '#ffffff', padding: 14, borderRadius: 12, fontSize: 15, maxHeight: 100, borderWidth: 1, borderColor: '#333333' },
  sendBtn: { backgroundColor: '#e85d24', width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: '#ffffff', fontSize: 20, fontWeight: 'bold' },
})