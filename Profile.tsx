import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native'
import { supabase } from './lib/supabase'

const GOALS = [
  { key: 'lose_fat', label: '🔥 Lose Fat', desc: 'Calorie deficit, high protein' },
  { key: 'build_muscle', label: '💪 Build Muscle', desc: 'Calorie surplus, progressive overload' },
  { key: 'recomp', label: '⚡ Recomp', desc: 'Maintain weight, change body composition' },
  { key: 'strength', label: '🏋️ Strength', desc: 'Max strength, low reps heavy weight' },
  { key: 'endurance', label: '🏃 Endurance', desc: 'Cardio focused, high volume' },
]

const ACTIVITY_LEVELS = [
  { key: 1.2, label: 'Sedentary', desc: 'Desk job, little exercise' },
  { key: 1.375, label: 'Light', desc: '1-3 days/week exercise' },
  { key: 1.55, label: 'Moderate', desc: '3-5 days/week exercise' },
  { key: 1.725, label: 'Heavy', desc: '6-7 days/week exercise' },
  { key: 1.9, label: 'Athlete', desc: 'Twice daily training' },
]

export default function Profile({ onBack }: { onBack: () => void }) {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [age, setAge] = useState('')
  const [sex, setSex] = useState<'male' | 'female'>('male')
  const [goal, setGoal] = useState('build_muscle')
  const [activity, setActivity] = useState(1.55)
  const [saving, setSaving] = useState(false)
  const [targets, setTargets] = useState<any>(null)

  const calculateTargets = () => {
    const w = parseFloat(weight)
    const h = parseFloat(height)
    const a = parseInt(age)
    if (!w || !h || !a) {
      Alert.alert('Missing info', 'Please fill in weight, height and age')
      return
    }

    const bmr = sex === 'male'
      ? (10 * w) + (6.25 * h) - (5 * a) + 5
      : (10 * w) + (6.25 * h) - (5 * a) - 161

    const tdee = bmr * activity
    const goalAdjust: any = { lose_fat: -500, build_muscle: 300, recomp: 0, strength: 200, endurance: 300 }
    const targetCal = Math.round(tdee + goalAdjust[goal])

    let protein = goal === 'lose_fat' ? w * 2.4 : w * 2.0
    let fat = goal === 'lose_fat' ? w * 0.8 : w * 1.0
    let carbs = Math.max(0, (targetCal - (protein * 4) - (fat * 9)) / 4)

    setTargets({
      calories: targetCal,
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
    })
  }

  const saveProfile = async () => {
    if (!targets) { Alert.alert('Calculate first', 'Tap Calculate Targets first'); return }
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('profiles').upsert({
      id: user.id,
      sex,
      height_cm: parseFloat(height),
      goal,
      activity_level: activity,
      target_calories: targets.calories,
      target_protein_g: targets.protein,
      target_carbs_g: targets.carbs,
      target_fat_g: targets.fat,
    })

    setSaving(false)
    Alert.alert('Saved! ⚙️', 'Profile updated successfully')
    onBack()
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>PROFILE</Text>
      </View>

      {/* Basic Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>BASIC INFO</Text>
        <View style={styles.row}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="80" placeholderTextColor="#666" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput style={styles.input} value={height} onChangeText={setHeight} keyboardType="numeric" placeholder="175" placeholderTextColor="#666" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Age</Text>
            <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder="25" placeholderTextColor="#666" />
          </View>
        </View>
        <View style={styles.sexRow}>
          <TouchableOpacity style={[styles.sexBtn, sex === 'male' && styles.sexBtnActive]} onPress={() => setSex('male')}>
            <Text style={[styles.sexBtnText, sex === 'male' && styles.sexBtnTextActive]}>♂ Male</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.sexBtn, sex === 'female' && styles.sexBtnActive]} onPress={() => setSex('female')}>
            <Text style={[styles.sexBtnText, sex === 'female' && styles.sexBtnTextActive]}>♀ Female</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Goal */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>YOUR GOAL</Text>
        {GOALS.map(g => (
          <TouchableOpacity key={g.key} style={[styles.optionBtn, goal === g.key && styles.optionBtnActive]} onPress={() => setGoal(g.key)}>
            <Text style={[styles.optionLabel, goal === g.key && styles.optionLabelActive]}>{g.label}</Text>
            <Text style={styles.optionDesc}>{g.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Activity */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>ACTIVITY LEVEL</Text>
        {ACTIVITY_LEVELS.map(a => (
          <TouchableOpacity key={a.key} style={[styles.optionBtn, activity === a.key && styles.optionBtnActive]} onPress={() => setActivity(a.key)}>
            <Text style={[styles.optionLabel, activity === a.key && styles.optionLabelActive]}>{a.label}</Text>
            <Text style={styles.optionDesc}>{a.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Calculate */}
      <TouchableOpacity style={styles.calcBtn} onPress={calculateTargets}>
        <Text style={styles.calcBtnText}>CALCULATE TARGETS</Text>
      </TouchableOpacity>

      {/* Results */}
      {targets && (
        <View style={styles.resultsCard}>
          <Text style={styles.cardTitle}>YOUR DAILY TARGETS</Text>
          <View style={styles.macroRow}>
            <View style={styles.macro}>
              <Text style={styles.macroValue}>{targets.calories}</Text>
              <Text style={styles.macroLabel}>KCAL</Text>
            </View>
            <View style={styles.macroDivider} />
            <View style={styles.macro}>
              <Text style={[styles.macroValue, { color: '#e85d24' }]}>{targets.protein}g</Text>
              <Text style={styles.macroLabel}>PROTEIN</Text>
            </View>
            <View style={styles.macroDivider} />
            <View style={styles.macro}>
              <Text style={[styles.macroValue, { color: '#4caf50' }]}>{targets.carbs}g</Text>
              <Text style={styles.macroLabel}>CARBS</Text>
            </View>
            <View style={styles.macroDivider} />
            <View style={styles.macro}>
              <Text style={[styles.macroValue, { color: '#2196f3' }]}>{targets.fat}g</Text>
              <Text style={styles.macroLabel}>FAT</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={saveProfile} disabled={saving}>
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'SAVE PROFILE'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 120 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111', padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 16 },
  back: { color: '#e85d24', fontSize: 16 },
  title: { color: '#ffffff', fontSize: 24, fontWeight: '900', letterSpacing: 3 },
  card: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333333' },
  cardTitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 3, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  inputGroup: { flex: 1 },
  label: { color: '#aaaaaa', fontSize: 11, letterSpacing: 1, marginBottom: 6 },
  input: { backgroundColor: '#2a2a2a', color: '#ffffff', padding: 12, borderRadius: 10, fontSize: 16, textAlign: 'center', borderWidth: 1, borderColor: '#333333' },
  sexRow: { flexDirection: 'row', gap: 12 },
  sexBtn: { flex: 1, padding: 14, borderRadius: 10, backgroundColor: '#2a2a2a', alignItems: 'center', borderWidth: 1, borderColor: '#333333' },
  sexBtnActive: { backgroundColor: '#e85d2420', borderColor: '#e85d24' },
  sexBtnText: { color: '#aaaaaa', fontSize: 15 },
  sexBtnTextActive: { color: '#e85d24', fontWeight: 'bold' },
  optionBtn: { padding: 14, borderRadius: 12, backgroundColor: '#2a2a2a', marginBottom: 8, borderWidth: 1, borderColor: '#333333' },
  optionBtnActive: { backgroundColor: '#e85d2420', borderColor: '#e85d24' },
  optionLabel: { color: '#aaaaaa', fontSize: 15, fontWeight: '600' },
  optionLabelActive: { color: '#e85d24' },
  optionDesc: { color: '#666666', fontSize: 12, marginTop: 2 },
  calcBtn: { backgroundColor: '#c9a84c', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  calcBtnText: { color: '#000000', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  resultsCard: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#333333' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  macro: { flex: 1, alignItems: 'center' },
  macroValue: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  macroLabel: { color: '#aaaaaa', fontSize: 10, letterSpacing: 2, marginTop: 4 },
  macroDivider: { width: 1, height: 30, backgroundColor: '#333333' },
  saveBtn: { backgroundColor: '#e85d24', padding: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
})