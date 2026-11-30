import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { HussStore } from '../../src/storage/storageEngine.ts';
import { HydrationEngine } from '../../src/core/hydration/hydrationEngine.ts';
import { NutritionEngine, FoodItemReference } from '../../src/core/nutrition/nutritionEngine.ts';
import { AudioEngine } from '../../src/core/audio/audioEngine.ts';
import type { MealLogItem } from '../../src/core/types/index.ts';

export default function HydrationTabScreen() {
  const store = HussStore.getInstance();
  const user = store.getUser();

  const [hydration, setHydration] = useState(store.getHydration());
  const [showFormula, setShowFormula] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [searchFoodQuery, setSearchFoodQuery] = useState('');

  // Sample meal log state with Indian & Gym Staples
  const [meals, setMeals] = useState<MealLogItem[]>([
    {
      id: 'm1',
      name: 'Breakfast: 3 Whole Eggs + 2 Brown Bread + Black Coffee',
      mealType: 'breakfast',
      calories: 386,
      proteinG: 25.0,
      carbsG: 28.0,
      fatG: 18.0,
      timestamp: '08:15 AM'
    },
    {
      id: 'm2',
      name: 'Lunch: 3 Rotis + 150g Paneer Bhurji + Yellow Moong Dal',
      mealType: 'lunch',
      calories: 720,
      proteinG: 41.5,
      carbsG: 72.0,
      fatG: 28.5,
      timestamp: '01:30 PM'
    },
    {
      id: 'm3',
      name: 'Pre-Workout: 1 Banana + 1 Scoop Whey in Water',
      mealType: 'snack',
      calories: 225,
      proteinG: 26.3,
      carbsG: 29.0,
      fatG: 1.3,
      timestamp: '05:00 PM'
    }
  ]);

  const targetCalories = 2500;
  const targetProtein = 165;
  const targetCarbs = 280;
  const targetFat = 70;

  const currentMacros = NutritionEngine.sumDailyMacros(meals);

  const handleAddWater = (ml: number, label: string) => {
    const updated = store.logWater(ml, 'manual');
    setHydration({ ...updated });
    Alert.alert('Hydration Logged', `+${ml}ml added from ${label}! Keep crushing it.`);
  };

  const handleTriggerVocalNudge = () => {
    const quote = AudioEngine.playVocalShoutout(user.name, user.toneMode);
    Alert.alert('🗣️ Vocal Audio Nudge', `"${quote}"\n\n[Playing audio at phone volume]`);
  };

  const handleAddFoodItem = (food: FoodItemReference) => {
    const newMeal: MealLogItem = {
      id: `m_${Date.now()}`,
      name: `${food.name} (${food.standardServing})`,
      mealType: 'snack',
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMeals([newMeal, ...meals]);
    setShowFoodModal(false);
  };

  const hydrationPct = Math.min(100, Math.round((hydration.consumedMl / hydration.totalTargetMl) * 100));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Hydration & Diet</Text>
            <Text style={styles.headerSubtitle}>Dynamic fluid balance & macro fuel</Text>
          </View>
          <TouchableOpacity style={styles.vocalNudgeBtn} onPress={handleTriggerVocalNudge}>
            <MaterialIcons name="volume-up" size={20} color="#181C1F" />
            <Text style={styles.vocalNudgeBtnText}>HUSS ALERT</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Hydration Card */}
        <View style={styles.heroHydrationCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroLabelBadge}>
              <MaterialIcons name="water-drop" size={16} color="#181C1F" />
              <Text style={styles.heroLabelText}>DYNAMIC FLUID ENGINE</Text>
            </View>
            <TouchableOpacity onPress={() => setShowFormula(!showFormula)} style={styles.formulaToggleBtn}>
              <Text style={styles.formulaToggleText}>
                {showFormula ? 'Hide Formula ▲' : 'View Formula ▼'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gaugeContainer}>
            <Text style={styles.gaugeValue}>{(hydration.consumedMl / 1000).toFixed(2)}L</Text>
            <Text style={styles.gaugeTarget}>/ {(hydration.totalTargetMl / 1000).toFixed(2)}L TARGET</Text>
          </View>

          {/* Segmented Progress Meter */}
          <View style={styles.segmentedMeter}>
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((step) => {
              const isActive = hydrationPct >= step;
              return (
                <View
                  key={step}
                  style={[
                    styles.meterSegment,
                    isActive ? styles.meterSegmentActive : styles.meterSegmentInactive
                  ]}
                />
              );
            })}
          </View>
          <Text style={styles.meterPctText}>{hydrationPct}% Achieved Today</Text>

          {/* Quick Water Action Buttons */}
          <View style={styles.waterActionsRow}>
            <TouchableOpacity style={styles.waterActionPill} onPress={() => handleAddWater(250, 'Glass')}>
              <MaterialIcons name="local-drink" size={16} color="#181C1F" />
              <Text style={styles.waterActionText}>+250ml Glass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waterActionPill} onPress={() => handleAddWater(500, 'Bottle')}>
              <MaterialIcons name="water" size={16} color="#181C1F" />
              <Text style={styles.waterActionText}>+500ml Bottle</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waterActionPill} onPress={() => handleAddWater(750, 'Shaker')}>
              <MaterialIcons name="fitness-center" size={16} color="#181C1F" />
              <Text style={styles.waterActionText}>+750ml Shaker</Text>
            </TouchableOpacity>
          </View>

          {/* Expandable Formula Breakdown */}
          {showFormula && (
            <View style={styles.formulaDrawer}>
              <Text style={styles.formulaDrawerTitle}>Live Dynamic Calculation</Text>
              <View style={styles.formulaRow}>
                <Text style={styles.formulaRowLabel}>Base Target ({user.weightKg}kg × 35ml):</Text>
                <Text style={styles.formulaRowVal}>{hydration.baseTargetMl} ml</Text>
              </View>
              <View style={styles.formulaRow}>
                <Text style={styles.formulaRowLabel}>Sweat Loss Surcharge (Workouts):</Text>
                <Text style={styles.formulaRowVal}>+{hydration.workoutSurchargeMl} ml</Text>
              </View>
              <View style={styles.formulaRow}>
                <Text style={styles.formulaRowLabel}>Weather Surcharge (Hot/Humid):</Text>
                <Text style={styles.formulaRowVal}>+{hydration.weatherSurchargeMl} ml</Text>
              </View>
              <View style={[styles.formulaRow, styles.formulaTotalRow]}>
                <Text style={styles.formulaTotalLabel}>Total Daily Requirement:</Text>
                <Text style={styles.formulaTotalVal}>{hydration.totalTargetMl} ml</Text>
              </View>
            </View>
          )}
        </View>

        {/* Nutrition & Diet Bento Section */}
        <View style={styles.nutritionSectionHeader}>
          <Text style={styles.sectionTitle}>Daily Fuel & Nutrition</Text>
          <TouchableOpacity style={styles.addFoodBtn} onPress={() => setShowFoodModal(true)}>
            <MaterialIcons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addFoodBtnText}>Add Meal</Text>
          </TouchableOpacity>
        </View>

        {/* Macro Bars Card */}
        <View style={styles.macroCard}>
          <View style={styles.caloriesRow}>
            <View>
              <Text style={styles.macroHeading}>ENERGY INTAKE</Text>
              <Text style={styles.calorieText}>{currentMacros.calories} <Text style={styles.calorieUnit}>/ {targetCalories} kcal</Text></Text>
            </View>
            <View style={styles.calorieBadge}>
              <Text style={styles.calorieBadgeText}>{targetCalories - currentMacros.calories} kcal left</Text>
            </View>
          </View>

          {/* Macro Progress Rows */}
          <View style={styles.macroDetails}>
            {/* Protein */}
            <View style={styles.macroBarContainer}>
              <View style={styles.macroLabelRow}>
                <Text style={styles.macroName}>🥩 Protein (Target: {targetProtein}g)</Text>
                <Text style={styles.macroValue}>{currentMacros.proteinG}g ({Math.round((currentMacros.proteinG / targetProtein) * 100)}%)</Text>
              </View>
              <View style={styles.macroTrack}>
                <View style={[styles.macroFill, { width: `${Math.min(100, (currentMacros.proteinG / targetProtein) * 100)}%`, backgroundColor: '#FF6B6B' }]} />
              </View>
            </View>

            {/* Carbs */}
            <View style={styles.macroBarContainer}>
              <View style={styles.macroLabelRow}>
                <Text style={styles.macroName}>🍚 Carbs (Target: {targetCarbs}g)</Text>
                <Text style={styles.macroValue}>{currentMacros.carbsG}g ({Math.round((currentMacros.carbsG / targetCarbs) * 100)}%)</Text>
              </View>
              <View style={styles.macroTrack}>
                <View style={[styles.macroFill, { width: `${Math.min(100, (currentMacros.carbsG / targetCarbs) * 100)}%`, backgroundColor: '#F9C74F' }]} />
              </View>
            </View>

            {/* Fats */}
            <View style={styles.macroBarContainer}>
              <View style={styles.macroLabelRow}>
                <Text style={styles.macroName}>🥑 Fats (Target: {targetFat}g)</Text>
                <Text style={styles.macroValue}>{currentMacros.fatG}g ({Math.round((currentMacros.fatG / targetFat) * 100)}%)</Text>
              </View>
              <View style={styles.macroTrack}>
                <View style={[styles.macroFill, { width: `${Math.min(100, (currentMacros.fatG / targetFat) * 100)}%`, backgroundColor: '#43AA8B' }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Logged Meals List */}
        <View style={styles.mealListContainer}>
          <Text style={styles.mealListTitle}>Today's Logged Meals ({meals.length})</Text>
          {meals.map((meal) => (
            <View key={meal.id} style={styles.mealItemCard}>
              <View style={styles.mealTop}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealTime}>{meal.timestamp}</Text>
              </View>
              <View style={styles.mealPillsRow}>
                <View style={styles.macroPill}>
                  <Text style={styles.macroPillText}>{meal.calories} kcal</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: '#FEE2E2' }]}>
                  <Text style={[styles.macroPillText, { color: '#DC2626' }]}>{meal.proteinG}g P</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: '#FEF3C7' }]}>
                  <Text style={[styles.macroPillText, { color: '#D97706' }]}>{meal.carbsG}g C</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: '#D1FAE5' }]}>
                  <Text style={[styles.macroPillText, { color: '#059669' }]}>{meal.fatG}g F</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Indian Home Meals & Gym Staples Quick-Add Modal */}
      <Modal visible={showFoodModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Quick Add Fuel</Text>
              <TouchableOpacity onPress={() => setShowFoodModal(false)}>
                <MaterialIcons name="close" size={24} color="#181C1F" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>Indian home meals & gym bodybuilding staples</Text>

            <ScrollView style={styles.foodListScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.foodSectionTitle}>🇮🇳 Indian Home Meals</Text>
              {NutritionEngine.FOOD_DATABASE.filter(f => f.category === 'indian_home').map(item => (
                <TouchableOpacity key={item.id} style={styles.foodItemRow} onPress={() => handleAddFoodItem(item)}>
                  <View>
                    <Text style={styles.foodItemName}>{item.name}</Text>
                    <Text style={styles.foodItemServing}>{item.standardServing} • {item.calories} kcal</Text>
                  </View>
                  <View style={styles.foodItemMacro}>
                    <Text style={styles.foodItemProtein}>+{item.proteinG}g P</Text>
                    <MaterialIcons name="add-circle" size={24} color="#9CD8EE" />
                  </View>
                </TouchableOpacity>
              ))}

              <Text style={[styles.foodSectionTitle, { marginTop: 16 }]}>💪 Gym Staples & Supplements</Text>
              {NutritionEngine.FOOD_DATABASE.filter(f => f.category === 'gym_staple').map(item => (
                <TouchableOpacity key={item.id} style={styles.foodItemRow} onPress={() => handleAddFoodItem(item)}>
                  <View>
                    <Text style={styles.foodItemName}>{item.name}</Text>
                    <Text style={styles.foodItemServing}>{item.standardServing} • {item.calories} kcal</Text>
                  </View>
                  <View style={styles.foodItemMacro}>
                    <Text style={styles.foodItemProtein}>+{item.proteinG}g P</Text>
                    <MaterialIcons name="add-circle" size={24} color="#9CD8EE" />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF2F5'
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -0.5
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#667085',
    fontWeight: '500',
    marginTop: 2
  },
  vocalNudgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#9CD8EE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  vocalNudgeBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  heroHydrationCard: {
    backgroundColor: '#9CD8EE',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  heroLabelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  heroLabelText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  formulaToggleBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  formulaToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#181C1F'
  },
  gaugeContainer: {
    alignItems: 'center',
    marginVertical: 10
  },
  gaugeValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -1
  },
  gaugeTarget: {
    fontSize: 13,
    fontWeight: '700',
    color: '#344054',
    letterSpacing: 0.5
  },
  segmentedMeter: {
    flexDirection: 'row',
    height: 14,
    gap: 4,
    marginVertical: 14
  },
  meterSegment: {
    flex: 1,
    borderRadius: 7
  },
  meterSegmentActive: {
    backgroundColor: '#CCFF00'
  },
  meterSegmentInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)'
  },
  meterPctText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F',
    marginBottom: 16
  },
  waterActionsRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between'
  },
  waterActionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderRadius: 16,
    elevation: 1
  },
  waterActionText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  formulaDrawer: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 16,
    padding: 14
  },
  formulaDrawerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F',
    marginBottom: 8
  },
  formulaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3
  },
  formulaRowLabel: {
    fontSize: 12,
    color: '#475467',
    fontWeight: '500'
  },
  formulaRowVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F'
  },
  formulaTotalRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    marginTop: 6,
    paddingTop: 6
  },
  formulaTotalLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  formulaTotalVal: {
    fontSize: 13,
    fontWeight: '900',
    color: '#181C1F'
  },
  nutritionSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F'
  },
  addFoodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1E2326',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14
  },
  addFoodBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  macroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  caloriesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  macroHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 0.8
  },
  calorieText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#181C1F',
    marginTop: 2
  },
  calorieUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#667085'
  },
  calorieBadge: {
    backgroundColor: '#F2F4F7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10
  },
  calorieBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#344054'
  },
  macroDetails: {
    gap: 12
  },
  macroBarContainer: {
    gap: 4
  },
  macroLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  macroName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#344054'
  },
  macroValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F'
  },
  macroTrack: {
    height: 8,
    backgroundColor: '#F2F4F7',
    borderRadius: 4,
    overflow: 'hidden'
  },
  macroFill: {
    height: '100%',
    borderRadius: 4
  },
  mealListContainer: {
    marginBottom: 20
  },
  mealListTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#344054',
    marginBottom: 10
  },
  mealItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1
  },
  mealTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  mealName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F',
    flex: 1,
    marginRight: 8
  },
  mealTime: {
    fontSize: 11,
    fontWeight: '600',
    color: '#98A2B3'
  },
  mealPillsRow: {
    flexDirection: 'row',
    gap: 6
  },
  macroPill: {
    backgroundColor: '#F2F4F7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  macroPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#344054'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    maxHeight: '80%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#181C1F'
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#667085',
    marginTop: 2,
    marginBottom: 16
  },
  foodListScroll: {
    maxHeight: 450
  },
  foodSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F',
    marginBottom: 8
  },
  foodItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F4F7'
  },
  foodItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F'
  },
  foodItemServing: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  },
  foodItemMacro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  foodItemProtein: {
    fontSize: 12,
    fontWeight: '800',
    color: '#10B981'
  }
});
