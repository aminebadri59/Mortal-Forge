import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native'
import { supabase } from './lib/supabase'
import { calculateNextSet } from './lib/progression'

const EXERCISES = [
  { id: '1', name: 'Bench Press', category: 'Push' },
  { id: '2', name: 'Squat', category: 'Legs' },
  { id: '3', name: 'Deadlift', category: 'Pull' },
  { id: '4', name: 'Overhead Press', category: 'Push' },
  { id: '5', name: 'Pull Up', category: 'Pull' },
  { id: '6', name: 'Romanian Deadlift', category: 'Legs' },
  { id: '7', name: 'Barbell Row', category: 'Pull' },
  { id: '8', name: 'Dumbbell Curl', category: 'Arms' },
  { id: '9', name: 'Tricep Pushdown', category: 'Arms' },
  { id: '10', name: 'Leg Press', category: 'Legs' },
]

type Set = { weight: string; reps: string; rpe: string; done: boolean }
type ExerciseLog = { exercise: typeof EXERCISES[0]; sets: Set[] }

export default function Workout({ onBack }: { onBack: () => void }) {
  const [started, setStarted] = useState(false)
  const [logs, setLogs] = useState<ExerciseLog[]>([])
  const [saving, setSaving] = useState(false)

  const addExercise = (exercise: typeof EXERCISES[0]) => {
    const suggestion = calculateNextSet([], 8, 12, 8)
    setLogs(prev => [...prev, {
      exercise,
      sets: [{ weight: String(suggestion.weight), reps: String(suggestion.reps), rpe: '', done: false }]
    }])
    setStarted(true)
  }

  const addSet = (exerciseIndex: number) => {
    setLogs(prev => prev.map((log, i) =>
      i === exerciseIndex
        ? { ...log, sets: [...log.sets, { weight: '', reps: '', rpe: '', done: false }] }
        : log
    ))
  }

  const updateSet = (exerciseIndex: number, setIndex: number, field: keyof Set, value: string) => {
    setLogs(prev => prev.map((log, i) =>
      i === exerciseIndex
        ? { ...log, sets: log.sets.map((s, j) => j === setIndex ? { ...s, [field]: value } : s) }
        : log
    ))
  }

  const toggleSet = (exerciseIndex: number, setIndex: number) => {
    setLogs(prev => prev.map((log, i) => {
      if (i !== exerciseIndex) return log
      const updatedSets = log.sets.map((s, j) => j === setIndex ? { ...s, done: !s.done } : s)
      const doneSets = updatedSets
        .filter(s => s.done)
        .map(s => ({ weight: parseFloat(s.weight) || 0, reps: parseInt(s.reps) || 0, rpe: parseFloat(s.rpe) || 8 }))
      const suggestion = calculateNextSet(doneSets, 8, 12, 8)
      const nextUndoneIndex = updatedSets.findIndex((s, j) => j > setIndex && !s.done)
      if (nextUndoneIndex !== -1) {
        updatedSets[nextUndoneIndex] = { ...updatedSets[nextUndoneIndex], weight: String(suggestion.weight), reps: String(suggestion.reps) }
      }
      return { ...log, sets: updatedSets }
    }))
  }

  const saveSession = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: session } = await supabase
      .from('workout_sessions')
      .insert({ user_id: user.id, started_at: new Date().toISOString() })
      .select()
      .single()

    if (session) {
      for (const log of logs) {
        for (let i = 0; i < log.sets.length; i++) {
          const set = log.sets[i]
          if (!set.done) continue
          await supabase.from('session_sets').insert({
            session_id: session.id,
            exercise_id: log.exercise.id,
            order: i,
            set_number: i + 1,
            actual_weight_kg: parseFloat(set.weight) || 0,
            actual_reps: parseInt(set.reps) || 0,
            rpe_actual: parseFloat(set.rpe) || null,
          })
        }
      }
      await supabase.from('workout_sessions').update({ ended_at: new Date().toISOString() }).eq('id', session.id)
    }

    setSaving(false)
    alert('Workout saved! 💪')
    onBack()
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>WORKOUT</Text>
      </View>

      {logs.map((log, ei) => (
        <View key={ei} style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>{log.exercise.name}</Text>
          <Text style={styles.exerciseCategory}>{log.exercise.category}</Text>
          <View style={styles.setHeader}>
            <Text style={styles.setLabel}>WEIGHT</Text>
            <Text style={styles.setLabel}>REPS</Text>
            <Text style={styles.setLabel}>RPE</Text>
            <Text style={styles.setLabel}>✓</Text>
          </View>
          {log.sets.map((set, si) => (
            <View key={si} style={styles.setRow}>
              <TextInput
                style={[styles.setInput, set.done && styles.setInputDone]}
                placeholder="kg"
                placeholderTextColor="#666"
                value={set.weight}
                onChangeText={v => updateSet(ei, si, 'weight', v)}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.setInput, set.done && styles.setInputDone]}
                placeholder="reps"
                placeholderTextColor="#666"
                value={set.reps}
                onChangeText={v => updateSet(ei, si, 'reps', v)}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.setInput, set.done && styles.setInputDone]}
                placeholder="RPE"
                placeholderTextColor="#666"
                value={set.rpe}
                onChangeText={v => updateSet(ei, si, 'rpe', v)}
                keyboardType="numeric"
              />
              <TouchableOpacity onPress={() => toggleSet(ei, si)} style={[styles.checkBtn, set.done && styles.checkBtnDone]}>
                <Text style={styles.checkText}>✓</Text>
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity onPress={() => addSet(ei)} style={styles.addSetBtn}>
            <Text style={styles.addSetText}>+ Add Set</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.sectionTitle}>ADD EXERCISE</Text>
      {EXERCISES.map(ex => (
        <TouchableOpacity key={ex.id} onPress={() => addExercise(ex)} style={styles.exerciseBtn}>
          <Text style={styles.exerciseBtnText}>{ex.name}</Text>
          <Text style={styles.exerciseBtnCat}>{ex.category}</Text>
        </TouchableOpacity>
      ))}

      {started && (
        <TouchableOpacity style={styles.saveBtn} onPress={saveSession} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'FINISH & SAVE'}</Text>
        </TouchableOpacity>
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
  exerciseCard: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333333' },
  exerciseName: { color: '#ffffff', fontSize: 18, fontWeight: 'bold', marginBottom: 2 },
  exerciseCategory: { color: '#e85d24', fontSize: 12, letterSpacing: 2, marginBottom: 12 },
  setHeader: { flexDirection: 'row', marginBottom: 8, gap: 8 },
  setLabel: { color: '#aaaaaa', fontSize: 11, flex: 1, textAlign: 'center', letterSpacing: 1 },
  setRow: { flexDirection: 'row', gap: 8, marginBottom: 8, alignItems: 'center' },
  setInput: { flex: 1, backgroundColor: '#2a2a2a', color: '#ffffff', padding: 10, borderRadius: 8, textAlign: 'center', borderWidth: 1, borderColor: '#333333' },
  setInputDone: { backgroundColor: '#1a3a1a', borderColor: '#4caf50', color: '#4caf50' },
  checkBtn: { width: 40, height: 40, backgroundColor: '#2a2a2a', borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#333333' },
  checkBtnDone: { backgroundColor: '#1a3a1a', borderColor: '#4caf50' },
  checkText: { color: '#4caf50', fontSize: 16 },
  addSetBtn: { marginTop: 8, padding: 10, alignItems: 'center' },
  addSetText: { color: '#e85d24', fontSize: 14 },
  sectionTitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 3, marginBottom: 12, marginTop: 8 },
  exerciseBtn: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 16, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', borderWidth: 1, borderColor: '#333333' },
  exerciseBtnText: { color: '#ffffff', fontSize: 16 },
  exerciseBtnCat: { color: '#aaaaaa', fontSize: 14 },
  saveBtn: { backgroundColor: '#e85d24', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
})