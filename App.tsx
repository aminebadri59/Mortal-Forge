import { useState, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { supabase } from './lib/supabase'
import Dashboard from './Dashboard'
import { Session } from '@supabase/supabase-js'

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
  }, [])

  const handleAuth = async () => {
    setLoading(true)
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) Alert.alert('Error', error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) Alert.alert('Error', error.message)
      else Alert.alert('Success', 'Account created! You can now log in.')
    }
    setLoading(false)
  }

  if (session) return <Dashboard />

  return (
    <View style={styles.container}>
      <View style={styles.logoArea}>
        <Text style={styles.logo}>⚔️</Text>
        <Text style={styles.title}>MORTAL FORGE</Text>
        <Text style={styles.tagline}>Iron sharpens iron.</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Loading...' : isLogin ? 'LOGIN' : 'SIGN UP'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
          <Text style={styles.toggle}>
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111', justifyContent: 'center', padding: 28 },
  logoArea: { alignItems: 'center', marginBottom: 48 },
  logo: { fontSize: 56, marginBottom: 12 },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '900', letterSpacing: 4 },
  tagline: { color: '#aaaaaa', fontSize: 14, marginTop: 6, fontStyle: 'italic' },
  form: { gap: 12 },
  input: { backgroundColor: '#1e1e1e', color: '#ffffff', padding: 16, borderRadius: 14, fontSize: 16, borderWidth: 1, borderColor: '#333333' },
  button: { backgroundColor: '#e85d24', padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  toggle: { color: '#aaaaaa', textAlign: 'center', marginTop: 16, fontSize: 14 },
})