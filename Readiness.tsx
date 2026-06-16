import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native'
import { supabase } from './lib/supabase'

const SORENESS_AREAS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Quads', 'Hamstrings', 'Calves']

export default function Readiness({ onBack }: { onBack: () => void }) {
  const [sleep, setSleep] = useState(7)
  const [energy, setEnergy] = useState(5)
  const [soreness, setSoreness] = useState(3)
  const [sorenessAreas, setSorenessAreas] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const toggleArea = (area: string) => {
    setSorenessAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    )
  }

  const getReadinessScore = () => {
    const sleepScore = (sleep / 9) * 40
    const energyScore = (energy / 10) * 40
    const sorenessScore = ((10 - soreness) / 10) * 20
    return Math.round(sleepScore + energyScore + sorenessScore)
  }

  const getReadinessLabel = (score: number) => {
    if (score > 85) return { label: 'OPTIMAL 🔥', color: '#4caf50', advice: 'Push hard today. Great day to PR.' }
    if (score > 60) return { label: 'GOOD 💪', color: '#8bc34a', advice: 'Stick to the plan. Normal intensity.' }
    if (score > 40) return { label: 'MODERATE 😐', color: '#ff9800', advice: 'Reduce volume 15%. RPE cap 8.5.' }
    return { label: 'POOR 😴', color: '#f44336', advice: 'Consider mobility work or full rest.' }
  }

  const score = getReadinessScore()
  const { label, color, advice } = getReadinessLabel(score)

  const saveReadiness = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('workout_sessions').insert({
      user_id: user.id,
      sleep_hours: sleep,
      energy_level: energy,
      soreness_level: soreness,
      notes: sorenessAreas.join(', '),
    })

    setSaving(false)
    Alert.alert('Checked in!', `Readiness: ${score}% — ${advice}`)
    onBack()
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>READINESS</Text>
      </View>

      {/* Score Card */}
      <View style={[styles.scoreCard, { borderColor: color }]}>
        <Text style={styles.scoreLabel}>TODAY'S READINESS</Text>
        <Text style={[styles.score, { color }]}>{score}%</Text>
        <Text style={[styles.scoreStatus, { color }]}>{label}</Text>
        <Text style={styles.advice}>{advice}</Text>
      </View>

      {/* Sleep */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>SLEEP HOURS: <Text style={{ color: '#ffffff' }}>{sleep}h</Text></Text>
        <View style={styles.btnRow}>
          {[4, 5, 6, 7, 8, 9].map(h => (
            <TouchableOpacity
              key={h}
              style={[styles.optBtn, sleep === h && styles.optBtnActive]}
              onPress={() => setSleep(h)}
            >
              <Text style={[styles.optBtnText, sleep === h && styles.optBtnTextActive]}>{h}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Energy */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>ENERGY LEVEL: <Text style={{ color: '#ffffff' }}>{energy}/10</Text></Text>
        <View style={styles.btnRow}>
          {[1,2,3,4,5,6,7,8,9,10].map(n => (
            <TouchableOpacity
              key={n}
              style={[styles.optBtn, energy === n && styles.optBtnActive]}
              onPress={() => setEnergy(n)}
            >
              <Text style={[styles.optBtnText, energy === n && styles.optBtnTextActive]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Soreness */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>SORENESS: <Text style={{ color: '#ffffff' }}>{soreness}/10</Text></Text>
        <View style={styles.btnRow}>
          {[1,2,3,4,5,6,7,8,9,10].map(n => (
            <TouchableOpacity
              key={n}
              style={[styles.optBtn, soreness === n && styles.optBtnActive]}
              onPress={() => setSoreness(n)}
            >
              <Text style={[styles.optBtnText, soreness === n && styles.optBtnTextActive]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Sore Areas */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>SORE AREAS</Text>
        <View style={styles.areaGrid}>
          {SORENESS_AREAS.map(area => (
            <TouchableOpacity
              key={area}
              style={[styles.areaBtn, sorenessAreas.includes(area) && styles.areaBtnActive]}
              onPress={() => toggleArea(area)}
            >
              <Text style={[styles.areaBtnText, sorenessAreas.includes(area) && styles.areaBtnTextActive]}>
                {area}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={saveReadiness} disabled={saving}>
        <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'SAVE CHECK-IN'}</Text>
      </TouchableOpacity>

      <View style={{ height: 120 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111', padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 16 },
  back: { color: '#e85d24', fontSize: 16 },
  title: { color: '#ffffff', fontSize: 24, fontWeight: '900', letterSpacing: 3 },
  scoreCard: { borderRadius: 20, padding: 28, marginBottom: 20, alignItems: 'center', borderWidth: 2, backgroundColor: '#1e1e1e' },
  scoreLabel: { color: '#aaaaaa', fontSize: 11, letterSpacing: 3, marginBottom: 12 },
  score: { fontSize: 72, fontWeight: '900', lineHeight: 80 },
  scoreStatus: { fontSize: 18, fontWeight: '900', letterSpacing: 2, marginBottom: 10 },
  advice: { color: '#aaaaaa', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  card: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333333' },
  cardTitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 2, marginBottom: 14 },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optBtn: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#2a2a2a', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#333333' },
  optBtnActive: { backgroundColor: '#e85d24', borderColor: '#e85d24' },
  optBtnText: { color: '#aaaaaa', fontSize: 14 },
  optBtnTextActive: { color: '#ffffff', fontWeight: 'bold' },
  areaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  areaBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#2a2a2a', borderWidth: 1, borderColor: '#333333' },
  areaBtnActive: { backgroundColor: '#e85d2420', borderColor: '#e85d24' },
  areaBtnText: { color: '#aaaaaa', fontSize: 13 },
  areaBtnTextActive: { color: '#e85d24', fontWeight: 'bold' },
  saveBtn: { backgroundColor: '#e85d24', padding: 18, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
})