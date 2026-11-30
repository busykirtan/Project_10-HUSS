import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';
import { RunningEngine } from '../src/core/running/runningEngine.ts';
import type { RunningSession, RunningSplit } from '../src/core/types/index.ts';

export default function RunningHudScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();

  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(1695); // 28:15 default
  const [distanceKm, setDistanceKm] = useState(5.42);
  const [currentPace, setCurrentPace] = useState('05:14');
  const [avgPace, setAvgPace] = useState('05:22');
  const [heartRate, setHeartRate] = useState(158);
  const [cadence, setCadence] = useState(168);

  const splits: RunningSplit[] = [
    { kmIndex: 1, splitTimeSeconds: 325, paceString: '05:25', elevationGainM: 12 },
    { kmIndex: 2, splitTimeSeconds: 318, paceString: '05:18', elevationGainM: 8 },
    { kmIndex: 3, splitTimeSeconds: 310, paceString: '05:10', elevationGainM: 5 },
    { kmIndex: 4, splitTimeSeconds: 308, paceString: '05:08', elevationGainM: 14 },
    { kmIndex: 5, splitTimeSeconds: 314, paceString: '05:14', elevationGainM: 9 },
  ];

  // Timer loop
  useEffect(() => {
    let timer: any;
    if (isRunning) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          // every 3 seconds increment distance slightly
          if (next % 3 === 0) {
            setDistanceKm((d) => +(d + 0.01).toFixed(2));
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const estimatedSweatMl = RunningEngine.estimateSweatLossMl(elapsedSeconds / 60, heartRate, 28);

  const handleFinishRun = () => {
    setIsRunning(false);
    const session: RunningSession = {
      id: `run_${Date.now()}`,
      startTime: new Date(Date.now() - elapsedSeconds * 1000).toISOString(),
      endTime: new Date().toISOString(),
      distanceMeters: Math.round(distanceKm * 1000),
      durationSeconds: elapsedSeconds,
      avgPaceSecPerKm: 322,
      avgHeartRate: heartRate,
      cadenceSpm: cadence,
      sweatLossMl: estimatedSweatMl,
      splits
    };

    store.recordRunningSession(session);

    Alert.alert(
      '🏃 Run Completed!',
      `Distance: ${distanceKm} km\nTime: ${formatTime(elapsedSeconds)}\nAvg Pace: ${avgPace} /km\n\nSweat Surcharge: +${estimatedSweatMl}ml added to your Hydration Target!`,
      [
        {
          text: 'View Hydration',
          onPress: () => router.replace('/(tabs)/hydration')
        },
        {
          text: 'Back to Home',
          onPress: () => router.replace('/(tabs)')
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top GPS Status Header */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.gpsBadge}>
          <View style={styles.gpsDot} />
          <Text style={styles.gpsText}>GPS LOCKED • ACCURACY 3m</Text>
        </View>
        <TouchableOpacity 
          style={[styles.pauseBtn, !isRunning && styles.resumeBtn]} 
          onPress={() => setIsRunning(!isRunning)}
        >
          <MaterialIcons name={isRunning ? 'pause' : 'play-arrow'} size={20} color="#181C1F" />
          <Text style={styles.pauseBtnText}>{isRunning ? 'PAUSE' : 'RESUME'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Hero Pace Box */}
        <View style={styles.heroPaceBox}>
          <Text style={styles.heroPaceLabel}>CURRENT PACE</Text>
          <View style={styles.heroPaceRow}>
            <Text style={styles.heroPaceValue}>{currentPace}</Text>
            <Text style={styles.heroPaceUnit}>/km</Text>
          </View>
          <Text style={styles.heroTargetNote}>Target: 05:10 - 05:20 • On Track ⚡</Text>
        </View>

        {/* 4-Bento Metric Grid */}
        <View style={styles.metricsGrid}>
          {/* Distance */}
          <View style={styles.metricCard}>
            <Text style={styles.cardLabel}>TOTAL DISTANCE</Text>
            <Text style={styles.cardValue}>{distanceKm.toFixed(2)} <Text style={styles.cardUnit}>KM</Text></Text>
          </View>

          {/* Time */}
          <View style={styles.metricCard}>
            <Text style={styles.cardLabel}>TIME ELAPSED</Text>
            <Text style={styles.cardValue}>{formatTime(elapsedSeconds)}</Text>
          </View>

          {/* Avg Pace */}
          <View style={styles.metricCard}>
            <Text style={styles.cardLabel}>AVERAGE PACE</Text>
            <Text style={styles.cardValue}>{avgPace} <Text style={styles.cardUnit}>/km</Text></Text>
          </View>

          {/* Heart Rate */}
          <View style={styles.metricCard}>
            <Text style={styles.cardLabel}>HEART RATE</Text>
            <Text style={[styles.cardValue, { color: '#EF4444' }]}>{heartRate} <Text style={styles.cardUnit}>BPM</Text></Text>
          </View>
        </View>

        {/* Live Sweat Loss Alert Card */}
        <View style={styles.sweatLossCard}>
          <View style={styles.sweatTop}>
            <MaterialIcons name="water-drop" size={20} color="#181C1F" />
            <Text style={styles.sweatLossTitle}>Dynamic Sweat Loss Tracker</Text>
          </View>
          <Text style={styles.sweatLossValue}>~{estimatedSweatMl} ml Fluid Burned</Text>
          <Text style={styles.sweatLossDesc}>
            Calculated from 28°C ambient heat + 158 BPM intensity. This volume will automatically be added to today's hydration target.
          </Text>
        </View>

        {/* Kilometer Splits List */}
        <View style={styles.splitsSection}>
          <Text style={styles.splitsHeader}>Kilometer Splits</Text>
          {splits.map((s) => (
            <View key={s.kmIndex} style={styles.splitRow}>
              <View style={styles.splitKmPill}>
                <Text style={styles.splitKmText}>{s.kmIndex} KM</Text>
              </View>
              <Text style={styles.splitPaceText}>{s.paceString} /km</Text>
              <Text style={styles.splitElevationText}>+{s.elevationGainM}m</Text>
              <MaterialIcons name="check-circle" size={16} color="#CCFF00" />
            </View>
          ))}
        </View>

        {/* Slide/Hold to Finish */}
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinishRun}>
          <MaterialIcons name="sports-score" size={24} color="#181C1F" />
          <Text style={styles.finishBtnText}>FINISH & SAVE RUN</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121619'
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#252B30'
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#252B30',
    alignItems: 'center',
    justifyContent: 'center'
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E2326',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  gpsDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CCFF00'
  },
  gpsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#CCFF00',
    letterSpacing: 0.5
  },
  pauseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#CCFF00',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14
  },
  resumeBtn: {
    backgroundColor: '#9CD8EE'
  },
  pauseBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#181C1F'
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16
  },
  heroPaceBox: {
    backgroundColor: '#1E2326',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16
  },
  heroPaceLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 1
  },
  heroPaceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginVertical: 4
  },
  heroPaceValue: {
    fontSize: 64,
    fontWeight: '900',
    color: '#CCFF00',
    letterSpacing: -1
  },
  heroPaceUnit: {
    fontSize: 18,
    fontWeight: '700',
    color: '#98A2B3'
  },
  heroTargetNote: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CD8EE'
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#1E2326',
    borderRadius: 18,
    padding: 16
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 0.5
  },
  cardValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4
  },
  cardUnit: {
    fontSize: 13,
    fontWeight: '700',
    color: '#98A2B3'
  },
  sweatLossCard: {
    backgroundColor: '#9CD8EE',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16
  },
  sweatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6
  },
  sweatLossTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F'
  },
  sweatLossValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#181C1F',
    marginBottom: 4
  },
  sweatLossDesc: {
    fontSize: 11,
    color: '#344054',
    lineHeight: 16
  },
  splitsSection: {
    backgroundColor: '#1E2326',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20
  },
  splitsHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2B3236'
  },
  splitKmPill: {
    backgroundColor: '#2B3236',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  splitKmText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  splitPaceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  splitElevationText: {
    fontSize: 12,
    color: '#98A2B3'
  },
  finishBtn: {
    backgroundColor: '#CCFF00',
    borderRadius: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 4
  },
  finishBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: 0.5
  }
});
