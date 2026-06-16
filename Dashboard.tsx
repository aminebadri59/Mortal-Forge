import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { supabase } from './lib/supabase'
import Workout from './Workout'
import Nutrition from './Nutrition'
import Readiness from './Readiness'
import AICoach from './AICoach'
import Profile from './Profile'

export default function Dashboard() {
  const [screen, setScreen] = useState('dashboard')
  const [stats, setStats] = useState({ workouts: 0, streak: 0, volume: 0 })

  useEffect(() => {
    loadStats()
  }, [screen])

  const loadStats = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { count } = await supabase
      .from('workout_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .not('ended_at', 'is', null)

    const { data: sets } = await supabase
      .from('session_sets')
      .select('actual_weight_kg, actual_reps, session_id, workout_sessions!inner(user_id)')
      .eq('workout_sessions.user_id', user.id)

    const totalVolume = sets?.reduce((acc, s) =>
      acc + ((s.actual_weight_kg || 0) * (s.actual_reps || 0)), 0) || 0

    const { data: sessions } = await supabase
      .from('workout_sessions')
      .select('started_at')
      .eq('user_id', user.id)
      .not('ended_at', 'is', null)
      .order('started_at', { ascending: false })

    let streak = 0
    if (sessions?.length) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const dates = sessions.map(s => {
        const d = new Date(s.started_at)
        d.setHours(0, 0, 0, 0)
        return d.getTime()
      })
      const uniqueDates = [...new Set(dates)].sort((a, b) => b - a)
      for (let i = 0; i < uniqueDates.length; i++) {
        const expected = today.getTime() - i * 86400000
        if (uniqueDates[i] === expected) streak++
        else break
      }
    }

    setStats({ workouts: count || 0, streak, volume: Math.round(totalVolume) })
  }

  const handleLogout = async () => { await supabase.auth.signOut() }

  if (screen === 'workout') return <Workout onBack={() => setScreen('dashboard')} />
  if (screen === 'nutrition') return <Nutrition onBack={() => setScreen('dashboard')} />
  if (screen === 'readiness') return <Readiness onBack={() => setScreen('dashboard')} />
  if (screen === 'coach') return <AICoach onBack={() => setScreen('dashboard')} />
  if (screen === 'profile') return <Profile onBack={() => setScreen('dashboard')} />

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>MORTAL FORGE</Text>
          <Text style={styles.tagline}>Iron sharpens iron.</Text>
        </View>
        <TouchableOpacity onPress={() => setScreen('profile')} style={styles.profileBtn}>
          <Text style={styles.profileText}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.heroCard} onPress={() => setScreen('workout')}>
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>TODAY'S MISSION</Text>
          <Text style={styles.heroTitle}>START WORKOUT</Text>
          <Text style={styles.heroSub}>Log sets. Beat your ghost. Get stronger.</Text>
        </View>
        <Text style={styles.heroIcon}>🏋️</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.readinessBanner} onPress={() => setScreen('readiness')}>
        <View>
          <Text style={styles.readinessLabel}>MORNING CHECK-IN</Text>
          <Text style={styles.readinessText}>How recovered are you today?</Text>
        </View>
        <Text style={styles.readinessArrow}>→</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <TouchableOpacity style={styles.card} onPress={() => setScreen('nutrition')}>
          <Text style={styles.cardIcon}>🍖</Text>
          <Text style={styles.cardLabel}>FUEL</Text>
          <Text style={styles.cardSub}>Log nutrition</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.card, styles.cardGold]} onPress={() => setScreen('coach')}>
          <Text style={styles.cardIcon}>⚡</Text>
          <Text style={[styles.cardLabel, { color: '#c9a84c' }]}>AI COACH</Text>
          <Text style={styles.cardSub}>Ask anything</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.workouts}</Text>
          <Text style={styles.statLabel}>WORKOUTS</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.streak}</Text>
          <Text style={styles.statLabel}>STREAK</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.volume > 999 ? `${Math.round(stats.volume / 1000)}t` : `${stats.volume}kg`}</Text>
          <Text style={styles.statLabel}>TOTAL VOL</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>LOGOUT</Text>
      </TouchableOpacity>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2a241e' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  greeting: { color: '#e85d24', fontSize: 22, fontWeight: '900', letterSpacing: 3 },
  tagline: { color: '#aaaaaa', fontSize: 13, marginTop: 2, fontStyle: 'italic' },
  profileBtn: { padding: 8 },
  profileText: { fontSize: 24 },
  heroCard: { backgroundColor: '#e85d24', borderRadius: 20, padding: 24, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroContent: { flex: 1 },
  heroLabel: { color: '#fff', fontSize: 11, letterSpacing: 3, opacity: 0.9, marginBottom: 6 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  heroSub: { color: '#fff', fontSize: 13, opacity: 0.9 },
  heroIcon: { fontSize: 48 },
  readinessBanner: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 18, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 3, borderLeftColor: '#c9a84c', borderWidth: 1, borderColor: '#333333' },
  readinessLabel: { color: '#c9a84c', fontSize: 10, letterSpacing: 3, marginBottom: 4 },
  readinessText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  readinessArrow: { color: '#c9a84c', fontSize: 20 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  card: { flex: 1, backgroundColor: '#1e1e1e', borderRadius: 16, padding: 20, alignItems: 'flex-start', borderWidth: 1, borderColor: '#333333' },
  cardGold: { borderColor: '#c9a84c44' },
  cardIcon: { fontSize: 28, marginBottom: 10 },
  cardLabel: { color: '#ffffff', fontSize: 13, fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  cardSub: { color: '#aaaaaa', fontSize: 12 },
  statsRow: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#333333' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  statLabel: { color: '#aaaaaa', fontSize: 10, letterSpacing: 2, marginTop: 4 },
  statDivider: { width: 1, height: 30, backgroundColor: '#333333' },
  logoutBtn: { marginTop: 20, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#333333', borderRadius: 12 },
  logoutText: { color: '#aaaaaa', fontSize: 12, letterSpacing: 3 },
})