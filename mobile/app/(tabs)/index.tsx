import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { HussStore } from '../../src/storage/storageEngine.ts';
import { HydrationEngine } from '../../src/core/hydration/hydrationEngine.ts';

export default function HomeCommandCenter() {
  const router = useRouter();
  const store = HussStore.getInstance();

  const [user, setUser] = useState(store.getUser());
  const [hydration, setHydration] = useState(store.getHydration());

  const handleAddWater = (liters: number) => {
    const updated = store.logWater(Math.round(liters * 1000), 'quick_bottle_500');
    setHydration({ ...updated });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Top Header Bar */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoLetter}>H</Text>
            </View>
            <View>
              <Text style={styles.brandTitle}>HUSS</Text>
              <Text style={styles.tagline}>HUSS HUSS HUSS</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.streakBadge}
              onPress={() => router.push('/sunday-wrapped')}
            >
              <Text style={styles.streakText}>🔥 {user.streakDays}d</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.avatarCircle}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <MaterialIcons name="person" size={20} color="#181C1F" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bento Grid Row 1: Water & Protein */}
        <View style={styles.bentoRow}>
          
          {/* Water Card (Sky Blue) */}
          <View style={[styles.bentoCard, styles.waterCard]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.iconCircleWhite}>
                <MaterialIcons name="water-drop" size={18} color="#9CD8EE" />
              </View>
              <Text style={styles.cardCategoryLabel}>Hydration</Text>
            </View>
            <Text style={styles.bigStatText}>{(hydration.consumedMl / 1000).toFixed(2)}l</Text>
            <Text style={styles.subStatText}>of {(hydration.totalTargetMl / 1000).toFixed(2)}l target</Text>
            
            {/* Quick Log Buttons */}
            <View style={styles.quickWaterRow}>
              <TouchableOpacity 
                style={styles.quickPill} 
                onPress={() => handleAddWater(0.25)}
              >
                <Text style={styles.quickPillText}>+250ml</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.quickPill} 
                onPress={() => handleAddWater(0.50)}
              >
                <Text style={styles.quickPillText}>+500ml</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Protein Card (White) */}
          <View style={[styles.bentoCard, styles.proteinCard]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.iconCircleCoral}>
                <MaterialIcons name="restaurant" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.cardCategoryLabel}>Nutrition</Text>
            </View>
            <Text style={styles.bigStatText}>130g</Text>
            <Text style={styles.subStatText}>of 165g protein goal</Text>
            
            {/* Progress Bar */}
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: '78%' }]} />
            </View>
            <Text style={styles.microText}>35g remaining</Text>
          </View>

        </View>

        {/* Momentum Score & Today's Workout Hero Card */}
        <View style={styles.momentumHeroCard}>
          <View style={styles.momentumTopRow}>
            <View>
              <Text style={styles.momentumLabel}>MOMENTUM SCORE</Text>
              <Text style={styles.momentumNumber}>88<Text style={styles.momentumUnit}>/100</Text></Text>
              <Text style={styles.momentumStatus}>Optimal! +13% from last week</Text>
            </View>
            <View style={styles.momentumGaugeCircle}>
              <MaterialIcons name="speed" size={40} color="#BCE25C" />
            </View>
          </View>

          {/* Today's Workout Row */}
          <View style={styles.workoutBannerRow}>
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutCategory}>TODAY'S WORKOUT</Text>
              <Text style={styles.workoutTitle}>Upper Body Power & Core</Text>
              <Text style={styles.workoutSubtitle}>5 Exercises • 18 Sets • Est. 4,200kg</Text>
            </View>
            <TouchableOpacity 
              style={styles.startWorkoutButton}
              onPress={() => router.push('/gym-live')}
            >
              <MaterialIcons name="play-arrow" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Feature Action Pills (Sunday Wrapped, Rest Shield, Vocal Shoutout) */}
        <View style={styles.quickNavRow}>
          <TouchableOpacity 
            style={styles.actionTile}
            onPress={() => router.push('/rest-shield')}
          >
            <MaterialIcons name="shield" size={20} color="#10B981" />
            <Text style={styles.actionTileText}>Rest Shield</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionTile}
            onPress={() => router.push('/vocal-nudges')}
          >
            <MaterialIcons name="volume-up" size={20} color="#38BDF8" />
            <Text style={styles.actionTileText}>Vocal Nudges</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionTile}
            onPress={() => router.push('/sunday-wrapped')}
          >
            <MaterialIcons name="celebration" size={20} color="#EB7450" />
            <Text style={styles.actionTileText}>Wrapped</Text>
          </TouchableOpacity>
        </View>

        {/* Recovery Reminder Banner */}
        <TouchableOpacity 
          style={styles.reminderBanner}
          onPress={() => router.push('/vocal-nudges')}
        >
          <MaterialIcons name="notifications-active" size={20} color="#EB7450" />
          <Text style={styles.reminderBannerText}>
            Next in 45m: <Text style={styles.boldText}>'Huss! Huss! Huss! Drink 300ml'</Text>
          </Text>
        </TouchableOpacity>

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#9CD8EE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoLetter: {
    fontSize: 20,
    fontWeight: '800',
    color: '#181C1F'
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F'
  },
  tagline: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5C666D',
    letterSpacing: 0.5
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  streakBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F'
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  bentoCard: {
    flex: 1,
    borderRadius: 24,
    padding: 16,
    minHeight: 160,
    justifyContent: 'space-between'
  },
  waterCard: {
    backgroundColor: '#9CD8EE'
  },
  proteinCard: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconCircleWhite: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconCircleCoral: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EB7450',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardCategoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#181C1F'
  },
  bigStatText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#181C1F',
    marginTop: 6
  },
  subStatText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#5C666D'
  },
  quickWaterRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10
  },
  quickPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    borderRadius: 14,
    alignItems: 'center'
  },
  quickPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#181C1F'
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#EEF2F5',
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#BCE25C'
  },
  microText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#5C666D',
    marginTop: 4
  },
  momentumHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  momentumTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5',
    paddingBottom: 16,
    marginBottom: 16
  },
  momentumLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5C666D',
    letterSpacing: 0.5
  },
  momentumNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: '#181C1F',
    marginVertical: 2
  },
  momentumUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5C666D'
  },
  momentumStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981'
  },
  momentumGaugeCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EEF2F5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  workoutBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  workoutInfo: {
    flex: 1
  },
  workoutCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CD8EE',
    letterSpacing: 0.5
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#181C1F',
    marginTop: 2
  },
  workoutSubtitle: {
    fontSize: 12,
    color: '#5C666D',
    marginTop: 2
  },
  startWorkoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E2326',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12
  },
  quickNavRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16
  },
  actionTile: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1
  },
  actionTileText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#181C1F'
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1
  },
  reminderBannerText: {
    fontSize: 12,
    color: '#5C666D',
    flex: 1
  },
  boldText: {
    fontWeight: '700',
    color: '#181C1F'
  }
});
