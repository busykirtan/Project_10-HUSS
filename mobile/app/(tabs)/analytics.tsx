import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../../src/storage/storageEngine.ts';
import { StatsEngine } from '../../src/core/stats/statsEngine.ts';
import type { WeighInRecord } from '../../src/core/types/index.ts';

export default function AnalyticsTabScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const user = store.getUser();

  const [timeframe, setTimeframe] = useState<'30D' | '90D' | '1Y' | 'ALL'>('30D');
  const [weighIns, setWeighIns] = useState<WeighInRecord[]>(store.getWeighIns());
  const [showWeighInModal, setShowWeighInModal] = useState(false);
  const [newWeight, setNewWeight] = useState('74.5');
  const [newBodyFat, setNewBodyFat] = useState('14.2');

  const smoothedWeight = StatsEngine.calculate7DaySmoothedWeightKg(weighIns);
  const weightDelta = StatsEngine.calculateWeightDeltaKg(weighIns, timeframe === '30D' ? 30 : 90);
  const bmi = StatsEngine.calculateBmi(user.weightKg, user.heightCm);
  const progressScore = StatsEngine.computeCompositeProgressScore({
    workoutAdherencePct: 92,
    hydrationTargetAchievedDays: 6,
    activeStreakDays: user.streakDays,
    prHitThisWeek: true
  });

  const handleSaveWeighIn = () => {
    const w = parseFloat(newWeight);
    const bf = parseFloat(newBodyFat);
    if (isNaN(w) || w <= 30 || w >= 300) {
      Alert.alert('Invalid Weight', 'Please enter a realistic weight in kg.');
      return;
    }

    const newRecord: WeighInRecord = {
      id: `w_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      weightKg: w,
      bodyFatPct: isNaN(bf) ? undefined : bf
    };

    store.addWeighIn(newRecord);
    setWeighIns(store.getWeighIns());
    setShowWeighInModal(false);
    Alert.alert('Weigh-In Saved', `Logged ${w}kg. Dynamic hydration updated!`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Fitness Analytics</Text>
            <Text style={styles.headerSubtitle}>Body recomposition & performance velocity</Text>
          </View>
          <TouchableOpacity 
            style={styles.wrappedPill}
            onPress={() => router.push('/sunday-wrapped')}
          >
            <MaterialIcons name="auto-awesome" size={16} color="#181C1F" />
            <Text style={styles.wrappedPillText}>WRAPPED</Text>
          </TouchableOpacity>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeBar}>
          {(['30D', '90D', '1Y', 'ALL'] as const).map((tf) => (
            <TouchableOpacity
              key={tf}
              style={[styles.timeframeBtn, timeframe === tf && styles.timeframeBtnActive]}
              onPress={() => setTimeframe(tf)}
            >
              <Text style={[styles.timeframeBtnText, timeframe === tf && styles.timeframeBtnTextActive]}>
                {tf}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* HUSS Composite Progress Score Hero Banner */}
        <View style={styles.scoreHeroCard}>
          <View style={styles.scoreTopRow}>
            <View style={styles.scoreBadgePill}>
              <Text style={styles.scoreBadgeText}>HUSS COMPOSITE SCORE</Text>
            </View>
            <Text style={styles.scoreRankTier}>ELITE ATHLETE</Text>
          </View>
          <View style={styles.scoreCenter}>
            <Text style={styles.scoreNum}>{progressScore}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
          <Text style={styles.scoreInsightText}>+4 points gained this month • Consistent volume + perfect hydration</Text>
        </View>

        {/* Body Recomposition Bento Card */}
        <View style={styles.recompCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardMiniTag}>PHYSICAL STATS</Text>
              <Text style={styles.cardMainTitle}>Body Recomposition</Text>
            </View>
            <TouchableOpacity style={styles.logWeightBtn} onPress={() => setShowWeighInModal(true)}>
              <MaterialIcons name="add" size={16} color="#181C1F" />
              <Text style={styles.logWeightBtnText}>Log Weigh-In</Text>
            </TouchableOpacity>
          </View>

          {/* Key Stat Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>7-Day Smoothed</Text>
              <Text style={styles.statBigVal}>{smoothedWeight} <Text style={styles.statUnit}>kg</Text></Text>
              <Text style={styles.statDeltaText}>{weightDelta <= 0 ? `${weightDelta} kg` : `+${weightDelta} kg`} ({timeframe})</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Body Fat %</Text>
              <Text style={styles.statBigVal}>14.2%</Text>
              <Text style={[styles.statDeltaText, { color: '#10B981' }]}>-1.8% Lean Mass Gain</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>BMI Metric</Text>
              <Text style={styles.statBigVal}>{bmi}</Text>
              <Text style={styles.statDeltaText}>Normal / Athletic</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Waist Line</Text>
              <Text style={styles.statBigVal}>79 <Text style={styles.statUnit}>cm</Text></Text>
              <Text style={[styles.statDeltaText, { color: '#10B981' }]}>-3.0 cm Taper</Text>
            </View>
          </View>

          {/* Educational Note */}
          <View style={styles.noteBox}>
            <MaterialIcons name="info-outline" size={16} color="#667085" />
            <Text style={styles.noteText}>
              7-Day SMA filters out glycogen and hydration weight spikes for real fat-loss trends.
            </Text>
          </View>
        </View>

        {/* Strength Velocity: 1RM Compound Lifts */}
        <View style={styles.strengthCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardMiniTag}>GYM TONNAGE & 1RM</Text>
              <Text style={styles.cardMainTitle}>Strength Velocity</Text>
            </View>
            <View style={styles.prBadgePill}>
              <MaterialIcons name="emoji-events" size={14} color="#181C1F" />
              <Text style={styles.prBadgeText}>BENCH PR!</Text>
            </View>
          </View>

          <View style={styles.liftRow}>
            <View style={styles.liftLeft}>
              <MaterialIcons name="fitness-center" size={20} color="#181C1F" />
              <View>
                <Text style={styles.liftName}>Incline Barbell Bench</Text>
                <Text style={styles.liftSub}>Calculated 1RM • Epley Formula</Text>
              </View>
            </View>
            <View style={styles.liftRight}>
              <Text style={styles.liftWeight}>102.5 kg</Text>
              <Text style={styles.liftProgress}>+5.0 kg</Text>
            </View>
          </View>

          <View style={styles.liftRow}>
            <View style={styles.liftLeft}>
              <MaterialIcons name="fitness-center" size={20} color="#181C1F" />
              <View>
                <Text style={styles.liftName}>Back Squat Progression</Text>
                <Text style={styles.liftSub}>Calculated 1RM • Epley Formula</Text>
              </View>
            </View>
            <View style={styles.liftRight}>
              <Text style={styles.liftWeight}>140.0 kg</Text>
              <Text style={styles.liftProgress}>+10.0 kg</Text>
            </View>
          </View>

          <View style={[styles.liftRow, { borderBottomWidth: 0 }]}>
            <View style={styles.liftLeft}>
              <MaterialIcons name="fitness-center" size={20} color="#181C1F" />
              <View>
                <Text style={styles.liftName}>Conventional Deadlift</Text>
                <Text style={styles.liftSub}>Calculated 1RM • Epley Formula</Text>
              </View>
            </View>
            <View style={styles.liftRight}>
              <Text style={styles.liftWeight}>175.0 kg</Text>
              <Text style={styles.liftProgress}>+15.0 kg</Text>
            </View>
          </View>
        </View>

        {/* Cardio & Sport Silos Progression */}
        <View style={styles.cardioCard}>
          <Text style={styles.cardMiniTag}>SPORT SILOS</Text>
          <Text style={styles.cardMainTitle}>Endurance & Swimming Efficiency</Text>

          <View style={styles.sportCardsRow}>
            {/* Running 5K Tile */}
            <View style={styles.sportTile}>
              <View style={styles.sportIconCircle}>
                <MaterialIcons name="directions-run" size={20} color="#181C1F" />
              </View>
              <Text style={styles.sportTileLabel}>5K BEST PACE</Text>
              <Text style={styles.sportTileValue}>05:02 <Text style={styles.sportTileUnit}>/km</Text></Text>
              <Text style={styles.sportTileSub}>-18s vs Last Month</Text>
            </View>

            {/* Swimming SWOLF Tile */}
            <View style={styles.sportTile}>
              <View style={styles.sportIconCircle}>
                <MaterialIcons name="pool" size={20} color="#181C1F" />
              </View>
              <Text style={styles.sportTileLabel}>SWOLF SCORE</Text>
              <Text style={styles.sportTileValue}>36 <Text style={styles.sportTileUnit}>pts</Text></Text>
              <Text style={styles.sportTileSub}>Highly Efficient (18s+18str)</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Log Weigh-In Modal */}
      <Modal visible={showWeighInModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Morning Weigh-In</Text>
              <TouchableOpacity onPress={() => setShowWeighInModal(false)}>
                <MaterialIcons name="close" size={24} color="#181C1F" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>Morning fasted weigh-in feeds 7-day smoothing</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Body Weight (kg)</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="decimal-pad"
                value={newWeight}
                onChangeText={setNewWeight}
                placeholder="74.5"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Body Fat % (Optional)</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="decimal-pad"
                value={newBodyFat}
                onChangeText={setNewBodyFat}
                placeholder="14.2"
              />
            </View>

            <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveWeighIn}>
              <Text style={styles.modalSaveBtnText}>Save & Update Hydration Base</Text>
            </TouchableOpacity>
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
    marginBottom: 16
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
  wrappedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#CCFF00',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  wrappedPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  timeframeBar: {
    flexDirection: 'row',
    backgroundColor: '#E4E7EC',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16
  },
  timeframeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10
  },
  timeframeBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  timeframeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#667085'
  },
  timeframeBtnTextActive: {
    color: '#181C1F'
  },
  scoreHeroCard: {
    backgroundColor: '#1E2326',
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4
  },
  scoreTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  scoreBadgePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  scoreBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9CD8EE',
    letterSpacing: 0.5
  },
  scoreRankTier: {
    fontSize: 12,
    fontWeight: '800',
    color: '#CCFF00'
  },
  scoreCenter: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginVertical: 4
  },
  scoreNum: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1
  },
  scoreMax: {
    fontSize: 20,
    fontWeight: '700',
    color: '#98A2B3'
  },
  scoreInsightText: {
    fontSize: 12,
    color: '#D0D5DD',
    fontWeight: '500',
    marginTop: 4
  },
  recompCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  cardMiniTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 0.8
  },
  cardMainTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F',
    marginTop: 2
  },
  logWeightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#9CD8EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  logWeightBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14
  },
  statBox: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 12
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#667085'
  },
  statBigVal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#181C1F',
    marginVertical: 4
  },
  statUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#667085'
  },
  statDeltaText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981'
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F2F4F7',
    padding: 10,
    borderRadius: 12
  },
  noteText: {
    fontSize: 11,
    color: '#475467',
    fontWeight: '500',
    flex: 1
  },
  strengthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  prBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#CCFF00',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  prBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#181C1F'
  },
  liftRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F4F7'
  },
  liftLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  liftName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#181C1F'
  },
  liftSub: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  },
  liftRight: {
    alignItems: 'flex-end'
  },
  liftWeight: {
    fontSize: 16,
    fontWeight: '900',
    color: '#181C1F'
  },
  liftProgress: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
    marginTop: 2
  },
  cardioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  sportCardsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12
  },
  sportTile: {
    flex: 1,
    backgroundColor: '#9CD8EE',
    borderRadius: 16,
    padding: 14
  },
  sportIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  sportTileLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  sportTileValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#181C1F',
    marginVertical: 4
  },
  sportTileUnit: {
    fontSize: 12,
    fontWeight: '600'
  },
  sportTileSub: {
    fontSize: 11,
    fontWeight: '600',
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
    padding: 22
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
  inputGroup: {
    marginBottom: 16
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#344054',
    marginBottom: 6
  },
  textInput: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E4E7EC',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#181C1F'
  },
  modalSaveBtn: {
    backgroundColor: '#1E2326',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  }
});
