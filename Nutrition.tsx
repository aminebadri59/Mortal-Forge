import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native'
import { supabase } from './lib/supabase'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout']

const COMMON_FOODS = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'White Rice (100g)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Egg (1 large)', calories: 70, protein: 6, carbs: 0.6, fat: 5 },
  { name: 'Oats (100g)', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { name: 'Banana (1 medium)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { name: 'Whey Protein (1 scoop)', calories: 120, protein: 25, carbs: 3, fat: 1.5 },
  { name: 'Olive Oil (1 tbsp)', calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  { name: 'Sweet Potato (100g)', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  { name: 'Tuna (100g)', calories: 116, protein: 26, carbs: 0, fat: 1 },
  { name: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
]

type FoodLog = { food: typeof COMMON_FOODS[0]; quantity: string; mealType: string }

export default function Nutrition({ onBack }: { onBack: () => void }) {
  const [logs, setLogs] = useState<FoodLog[]>([])
  const [selectedMeal, setSelectedMeal] = useState('breakfast')
  const [saving, setSaving] = useState(false)

  const addFood = (food: typeof COMMON_FOODS[0]) => {
    setLogs(prev => [...prev, { food, quantity: '100', mealType: selectedMeal }])
  }

  const updateQuantity = (index: number, value: string) => {
    setLogs(prev => prev.map((log, i) => i === index ? { ...log, quantity: value } : log))
  }

  const removeFood = (index: number) => {
    setLogs(prev => prev.filter((_, i) => i !== index))
  }

  const getTotals = () => {
    return logs.reduce((acc, log) => {
      const ratio = (parseFloat(log.quantity) || 0) / 100
      return {
        calories: acc.calories + log.food.calories * ratio,
        protein: acc.protein + log.food.protein * ratio,
        carbs: acc.carbs + log.food.carbs * ratio,
        fat: acc.fat + log.food.fat * ratio,
      }
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 })
  }

  const saveMeals = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    for (const log of logs) {
      const ratio = (parseFloat(log.quantity) || 0) / 100
      const { data: food } = await supabase
        .from('food_items')
        .insert({
          user_id: user.id,
          name: log.food.name,
          serving_size_g: 100,
          calories_kcal: log.food.calories,
          protein_g: log.food.protein,
          carbs_g: log.food.carbs,
          fat_g: log.food.fat,
        })
        .select()
        .single()

      if (food) {
        await supabase.from('meal_logs').insert({
          user_id: user.id,
          meal_type: log.mealType,
          food_item_id: food.id,
          quantity_g: parseFloat(log.quantity) || 0,
          calories_kcal: log.food.calories * ratio,
          protein_g: log.food.protein * ratio,
          carbs_g: log.food.carbs * ratio,
          fat_g: log.food.fat * ratio,
        })
      }
    }

    setSaving(false)
    Alert.alert('Saved! 🍖', 'Meals logged successfully')
    onBack()
  }

  const totals = getTotals()

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>FUEL</Text>
      </View>

      {/* Macro Summary */}
      <View style={styles.macroCard}>
        <Text style={styles.macroTitle}>TODAY'S TOTALS</Text>
        <View style={styles.macroRow}>
          <View style={styles.macro}>
            <Text style={styles.macroValue}>{Math.round(totals.calories)}</Text>
            <Text style={styles.macroLabel}>KCAL</Text>
          </View>
          <View style={styles.macroDivider} />
          <View style={styles.macro}>
            <Text style={[styles.macroValue, { color: '#e85d24' }]}>{Math.round(totals.protein)}g</Text>
            <Text style={styles.macroLabel}>PROTEIN</Text>
          </View>
          <View style={styles.macroDivider} />
          <View style={styles.macro}>
            <Text style={[styles.macroValue, { color: '#4caf50' }]}>{Math.round(totals.carbs)}g</Text>
            <Text style={styles.macroLabel}>CARBS</Text>
          </View>
          <View style={styles.macroDivider} />
          <View style={styles.macro}>
            <Text style={[styles.macroValue, { color: '#2196f3' }]}>{Math.round(totals.fat)}g</Text>
            <Text style={styles.macroLabel}>FAT</Text>
          </View>
        </View>
      </View>

      {/* Meal Type Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mealTypeRow}>
        {MEAL_TYPES.map(type => (
          <TouchableOpacity
            key={type}
            style={[styles.mealTypeBtn, selectedMeal === type && styles.mealTypeBtnActive]}
            onPress={() => setSelectedMeal(type)}
          >
            <Text style={[styles.mealTypeBtnText, selectedMeal === type && styles.mealTypeBtnTextActive]}>
              {type.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Logged Foods */}
      {logs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LOGGED</Text>
          {logs.map((log, i) => (
            <View key={i} style={styles.logRow}>
              <Text style={styles.logName} numberOfLines={1}>{log.food.name}</Text>
              <TextInput
                style={styles.quantityInput}
                value={log.quantity}
                onChangeText={v => updateQuantity(i, v)}
                keyboardType="numeric"
              />
              <Text style={styles.logUnit}>g</Text>
              <TouchableOpacity onPress={() => removeFood(i)}>
                <Text style={styles.removeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Food List */}
      <Text style={styles.sectionTitle}>ADD FOOD</Text>
      {COMMON_FOODS.map((food, i) => (
        <TouchableOpacity key={i} onPress={() => addFood(food)} style={styles.foodBtn}>
          <View style={{ flex: 1 }}>
            <Text style={styles.foodName}>{food.name}</Text>
            <Text style={styles.foodMacros}>{food.calories} kcal · P: {food.protein}g · C: {food.carbs}g · F: {food.fat}g</Text>
          </View>
          <Text style={styles.addBtn}>+</Text>
        </TouchableOpacity>
      ))}

      {logs.length > 0 && (
        <TouchableOpacity style={styles.saveBtn} onPress={saveMeals} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'SAVE MEALS'}</Text>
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
  macroCard: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#333333' },
  macroTitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 3, marginBottom: 16 },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  macro: { flex: 1, alignItems: 'center' },
  macroValue: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  macroLabel: { color: '#aaaaaa', fontSize: 10, letterSpacing: 1, marginTop: 4 },
  macroDivider: { width: 1, height: 30, backgroundColor: '#333333' },
  mealTypeRow: { marginBottom: 20 },
  mealTypeBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1e1e1e', marginRight: 8, borderWidth: 1, borderColor: '#333333' },
  mealTypeBtnActive: { backgroundColor: '#e85d24', borderColor: '#e85d24' },
  mealTypeBtnText: { color: '#aaaaaa', fontSize: 13 },
  mealTypeBtnTextActive: { color: '#ffffff', fontWeight: 'bold' },
  section: { marginBottom: 20 },
  sectionTitle: { color: '#aaaaaa', fontSize: 11, letterSpacing: 3, marginBottom: 12 },
  logRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e1e1e', borderRadius: 12, padding: 12, marginBottom: 8, gap: 8, borderWidth: 1, borderColor: '#333333' },
  logName: { color: '#ffffff', flex: 1, fontSize: 13 },
  quantityInput: { backgroundColor: '#2a2a2a', color: '#ffffff', padding: 8, borderRadius: 8, width: 60, textAlign: 'center', borderWidth: 1, borderColor: '#333333' },
  logUnit: { color: '#aaaaaa' },
  removeBtn: { color: '#e85d24', fontSize: 16, paddingHorizontal: 4 },
  foodBtn: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 16, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#333333' },
  foodName: { color: '#ffffff', fontSize: 15, marginBottom: 4, fontWeight: '600' },
  foodMacros: { color: '#aaaaaa', fontSize: 12 },
  addBtn: { color: '#e85d24', fontSize: 28, fontWeight: 'bold', marginLeft: 12 },
  saveBtn: { backgroundColor: '#e85d24', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
})