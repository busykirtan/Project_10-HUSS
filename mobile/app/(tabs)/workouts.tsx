import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function MyWorkoutsScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'gym' | 'run' | 'swim' | 'sports'>('all');

  const daysOfWeek = [
    { day: 'S', active: true },
    { day: 'M', active: true },
    { day: 'T', active: false },
    { day: 'W', active: true },
    { day: 'T', active: true },
    { day: 'F', active: false },
    { day: 'S', active: true }
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Top Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>My Workouts</Text>
            <Text style={styles.screenSubtitle}>Independent sport silos. Pure progression.</Text>
          </View>
          <TouchableOpacity style={styles.addRoutineButton}>
            <MaterialIcons name="add" size={24} color="#181C1F" />
          </TouchableOpacity>
        </View>

        {/* Training Days Week Strip */}
        <View style={styles.weekStripContainer}>
          <Text style={styles.weekStripLabel}>TRAINING DAYS THIS WEEK (5/7)</Text>
          <View style={styles.daysRow}>
            {daysOfWeek.map((d, index) => (
              <View 
                key={index} 
                style={[styles.dayCircle, d.active ? styles.dayCircleActive : styles.dayCircleInactive]}
              >
                <Text style={[styles.dayText, d.active ? styles.dayTextActive : styles.dayTextInactive]}>
                  {d.day}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Category Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          <TouchableOpacity 
            style={[styles.categoryPill, selectedCategory === 'all' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('all')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'all' && styles.categoryPillTextActive]}>
              All Routines
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.categoryPill, selectedCategory === 'gym' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('gym')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'gym' && styles.categoryPillTextActive]}>
              Gym Strength
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.categoryPill, selectedCategory === 'run' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('run')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'run' && styles.categoryPillTextActive]}>
              Running (GPS)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.categoryPill, selectedCategory === 'swim' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('swim')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'swim' && styles.categoryPillTextActive]}>
              Swimming
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.categoryPill, selectedCategory === 'sports' && styles.categoryPillActive]}
            onPress={() => setSelectedCategory('sports')}
          >
            <Text style={[styles.categoryPillText, selectedCategory === 'sports' && styles.categoryPillTextActive]}>
              Sports & HIIT
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* 3-Column Quick Launch Tiles */}
        <View style={styles.quickLaunchContainer}>
          <Text style={styles.sectionHeaderLabel}>QUICK SPORT LAUNCH</Text>
          <View style={styles.tilesRow}>
            
            <TouchableOpacity 
              style={styles.quickTile}
              onPress={() => router.push('/running-hud')}
            >
              <View style={[styles.tileIconCircle, { backgroundColor: '#D8F0FA' }]}>
                <MaterialIcons name="directions-run" size={20} color="#0284C7" />
              </View>
              <Text style={styles.tileTitle}>Outdoor Run</Text>
              <Text style={styles.tileMeta}>GPS Pace HUD</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickTile}
              onPress={() => router.push('/swim-tap')}
            >
              <View style={[styles.tileIconCircle, { backgroundColor: '#EAF6CC' }]}>
                <MaterialIcons name="pool" size={20} color="#65A30D" />
              </View>
              <Text style={styles.tileTitle}>Pool Swim</Text>
              <Text style={styles.tileMeta}>Tap HUD 25m</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickTile}
              onPress={() => router.push('/sports-hud')}
            >
              <View style={[styles.tileIconCircle, { backgroundColor: '#FCE4DC' }]}>
                <MaterialIcons name="sports-tennis" size={20} color="#EB7450" />
              </View>
              <Text style={styles.tileTitle}>Court Sports</Text>
              <Text style={styles.tileMeta}>Badminton / HIIT</Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* Routine Cards List */}
        <Text style={styles.sectionHeaderLabel}>MY GYM ROUTINES</Text>

        {/* Routine Card 1 */}
        <View style={styles.routineCardSkyBlue}>
          <View style={styles.routineHeader}>
            <View>
              <Text style={styles.routineCategoryTag}>CHEST & TRICEPS</Text>
              <Text style={styles.routineTitle}>Push Heavy Power</Text>
            </View>
            <View style={styles.checkCircle}>
              <MaterialIcons name="check" size={16} color="#181C1F" />
            </View>
          </View>
          <Text style={styles.routineExercises}>
            Barbell Incline Press • Weighted Dips • Cable Flys • Tricep Extension
          </Text>
          <View style={styles.routineMetaRow}>
            <Text style={styles.metaBadge}>Last: 2d ago</Text>
            <Text style={styles.metaBadge}>Est: 5,400kg volume</Text>
            <TouchableOpacity 
              style={styles.startRoutineButton}
              onPress={() => router.push('/gym-live')}
            >
              <Text style={styles.startRoutineButtonText}>Start Routine</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Routine Card 2 */}
        <View style={styles.routineCardWhite}>
          <View style={styles.routineHeader}>
            <View>
              <Text style={[styles.routineCategoryTag, { color: '#EB7450' }]}>BACK & BICEPS</Text>
              <Text style={styles.routineTitle}>Pull & Rear Delts</Text>
            </View>
          </View>
          <Text style={styles.routineExercises}>
            Weighted Pull-ups • Barbell Rows • Lat Pulldown • Facepulls • Incline Curls
          </Text>
          <View style={styles.routineMetaRow}>
            <Text style={styles.metaBadge}>Last: 4d ago</Text>
            <Text style={styles.metaBadge}>Est: 6,100kg volume</Text>
            <TouchableOpacity 
              style={styles.startRoutineButton}
              onPress={() => router.push('/gym-live')}
            >
              <Text style={styles.startRoutineButtonText}>Start Routine</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Routine Card 3 */}
        <View style={styles.routineCardWhite}>
          <View style={styles.routineHeader}>
            <View>
              <Text style={[styles.routineCategoryTag, { color: '#65A30D' }]}>QUAD & GLUTES</Text>
              <Text style={styles.routineTitle}>Leg Day & Squat Power</Text>
            </View>
          </View>
          <Text style={styles.routineExercises}>
            Back Squats • Romanian Deadlifts • Bulgarian Split Squats • Calf Raises
          </Text>
          <View style={styles.routineMetaRow}>
            <Text style={styles.metaBadge}>Last: 6d ago</Text>
            <Text style={styles.metaBadge}>Est: 7,200kg volume</Text>
            <TouchableOpacity 
              style={styles.startRoutineButton}
              onPress={() => router.push('/gym-live')}
            >
              <Text style={styles.startRoutineButtonText}>Start Routine</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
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
    paddingTop: 12,
    paddingBottom: 100
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#181C1F'
  },
  screenSubtitle: {
    fontSize: 12,
    color: '#5C666D',
    marginTop: 2
  },
  addRoutineButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  weekStripContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1
  },
  weekStripLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5C666D',
    letterSpacing: 0.5,
    marginBottom: 10
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  dayCircleActive: {
    backgroundColor: '#BCE25C'
  },
  dayCircleInactive: {
    backgroundColor: '#EEF2F5'
  },
  dayText: {
    fontSize: 13,
    fontWeight: '700'
  },
  dayTextActive: {
    color: '#181C1F'
  },
  dayTextInactive: {
    color: '#5C666D'
  },
  categoryScroll: {
    gap: 8,
    marginBottom: 20
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8EC'
  },
  categoryPillActive: {
    backgroundColor: '#1E2326',
    borderColor: '#1E2326'
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5C666D'
  },
  categoryPillTextActive: {
    color: '#FFFFFF'
  },
  quickLaunchContainer: {
    marginBottom: 20
  },
  sectionHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5C666D',
    letterSpacing: 0.5,
    marginBottom: 10
  },
  tilesRow: {
    flexDirection: 'row',
    gap: 10
  },
  quickTile: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1
  },
  tileIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F',
    textAlign: 'center'
  },
  tileMeta: {
    fontSize: 10,
    color: '#5C666D',
    marginTop: 2
  },
  routineCardSkyBlue: {
    backgroundColor: '#9CD8EE',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14
  },
  routineCardWhite: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  routineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  routineCategoryTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  routineTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F',
    marginTop: 2
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#BCE25C',
    alignItems: 'center',
    justifyContent: 'center'
  },
  routineExercises: {
    fontSize: 12,
    color: '#181C1F',
    opacity: 0.85,
    lineHeight: 18,
    marginBottom: 14
  },
  routineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  metaBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#181C1F',
    opacity: 0.7
  },
  startRoutineButton: {
    backgroundColor: '#1E2326',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16
  },
  startRoutineButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  }
});
