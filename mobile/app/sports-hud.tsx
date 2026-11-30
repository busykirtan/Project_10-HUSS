import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';
import { HydrationEngine } from '../src/core/hydration/hydrationEngine.ts';

type Sport = 'badminton' | 'tennis' | 'football' | 'basketball' | 'hiit';
type Intensity = 'moderate' | 'high' | 'intense';

export default function SportsHudScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();

  const [selectedSport, setSelectedSport] = useState<Sport>('badminton');
  const [intensity, setIntensity] = useState<Intensity>('high');
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(2520); // 42:00
  const [heartRate, setHeartRate] = useState(164);
  const [courtCoverageKm, setCourtCoverageKm] = useState(3.8);

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          if (next % 5 === 0) {
            setCourtCoverageKm((c) => +(c + 0.01).toFixed(2));
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const durationMin = Math.round(elapsedSeconds / 60);
  const sweatLossMl = HydrationEngine.calculateSportSweatLossMl(durationMin, intensity);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleFinishMatch = () => {
    setIsPlaying(false);
    store.addWorkoutSweatSurcharge(sweatLossMl);

    Alert.alert(
      '🏆 Match Completed!',
      `Sport: ${selectedSport.toUpperCase()}\nDuration: ${formatTime(elapsedSeconds)}\nIntensity: ${intensity.toUpperCase()}\nEstimated Court Coverage: ${courtCoverageKm} km\n\nSweat Surcharge: +${sweatLossMl}ml added to your Hydration Target!`,
      [
        {
          text: 'View Hydration',
          onPress: () => router.replace('/(tabs)/hydration')
        },
        {
          text: 'Back to Workouts',
          onPress: () => router.replace('/(tabs)/workouts')
        }
      ]
    );
  };

  const sportIcons: Record<Sport, any> = {
    badminton: 'sports-tennis',
    tennis: 'sports-baseball',
    football: 'sports-soccer',
    basketball: 'sports-basketball',
    hiit: 'bolt'
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.courtBadge}>
          <MaterialIcons name="sports" size={16} color="#CCFF00" />
          <Text style={styles.courtBadgeText}>COURT & MATCH SILO</Text>
        </View>
        <TouchableOpacity
          style={[styles.pauseBtn, !isPlaying && styles.resumeBtn]}
          onPress={() => setIsPlaying(!isPlaying)}
        >
          <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={20} color="#181C1F" />
          <Text style={styles.pauseBtnText}>{isPlaying ? 'PAUSE' : 'RESUME'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Sport Type Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sportSelectorRow}>
          {(['badminton', 'tennis', 'football', 'basketball', 'hiit'] as const).map((s) => {
            const isSelected = selectedSport === s;
            return (
              <TouchableOpacity
                key={s}
                style={[styles.sportPill, isSelected && styles.sportPillActive]}
                onPress={() => setSelectedSport(s)}
              >
                <MaterialIcons
                  name={sportIcons[s]}
                  size={16}
                  color={isSelected ? '#181C1F' : '#98A2B3'}
                />
                <Text style={[styles.sportPillText, isSelected && styles.sportPillTextActive]}>
                  {s.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Hero Clock & Match Readout */}
        <View style={styles.heroMatchCard}>
          <Text style={styles.heroMatchLabel}>MATCH TIME ELAPSED</Text>
          <Text style={styles.heroClockText}>{formatTime(elapsedSeconds)}</Text>

          <View style={styles.intensityBar}>
            {(['moderate', 'high', 'intense'] as const).map((lvl) => {
              const isActive = intensity === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  style={[styles.intensityPill, isActive && styles.intensityPillActive]}
                  onPress={() => setIntensity(lvl)}
                >
                  <Text style={[styles.intensityPillText, isActive && styles.intensityPillTextActive]}>
                    {lvl === 'intense' ? '⚡ TOURNAMENT INTENSE' : lvl.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Match Metrics Grid */}
        <View style={styles.grid}>
          {/* Heart Rate */}
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>INTENSITY / HR</Text>
            <Text style={[styles.gridVal, { color: '#EF4444' }]}>{heartRate} <Text style={styles.gridUnit}>BPM</Text></Text>
            <Text style={styles.gridSub}>Zone 4 High Anaerobic</Text>
          </View>

          {/* Court Coverage */}
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>COURT SPRINT</Text>
            <Text style={styles.gridVal}>{courtCoverageKm} <Text style={styles.gridUnit}>KM</Text></Text>
            <Text style={styles.gridSub}>Accelerometer Pedometer</Text>
          </View>
        </View>

        {/* Dynamic Sweat Loss Box */}
        <View style={styles.sweatCard}>
          <View style={styles.sweatTop}>
            <MaterialIcons name="water-drop" size={20} color="#181C1F" />
            <Text style={styles.sweatTitle}>Real-time Court Sweat Burn</Text>
          </View>
          <Text style={styles.sweatNumber}>~{sweatLossMl} ml Fluid Lost</Text>
          <Text style={styles.sweatDesc}>
            Calculated from {durationMin} min of {intensity} {selectedSport}. Automatic surcharge is queued for your dynamic daily hydration target.
          </Text>
        </View>

        {/* Finish Button */}
        <TouchableOpacity style={styles.finishMatchBtn} onPress={handleFinishMatch}>
          <MaterialIcons name="emoji-events" size={24} color="#181C1F" />
          <Text style={styles.finishMatchBtnText}>FINISH MATCH & RECORD (+{sweatLossMl}ml)</Text>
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
  header: {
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
  courtBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E2326',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14
  },
  courtBadgeText: {
    fontSize: 11,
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
  sportSelectorRow: {
    marginBottom: 16
  },
  sportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E2326',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginRight: 8
  },
  sportPillActive: {
    backgroundColor: '#CCFF00'
  },
  sportPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#98A2B3'
  },
  sportPillTextActive: {
    color: '#181C1F'
  },
  heroMatchCard: {
    backgroundColor: '#1E2326',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16
  },
  heroMatchLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 1
  },
  heroClockText: {
    fontSize: 64,
    fontWeight: '900',
    color: '#CCFF00',
    letterSpacing: -1,
    marginVertical: 4
  },
  intensityBar: {
    flexDirection: 'row',
    backgroundColor: '#252B30',
    borderRadius: 14,
    padding: 4,
    width: '100%',
    marginTop: 10
  },
  intensityPill: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 10
  },
  intensityPillActive: {
    backgroundColor: '#9CD8EE'
  },
  intensityPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#98A2B3'
  },
  intensityPillTextActive: {
    color: '#181C1F'
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#1E2326',
    borderRadius: 18,
    padding: 16
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 0.5
  },
  gridVal: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4
  },
  gridUnit: {
    fontSize: 13,
    fontWeight: '700',
    color: '#98A2B3'
  },
  gridSub: {
    fontSize: 11,
    color: '#9CD8EE',
    marginTop: 4,
    fontWeight: '500'
  },
  sweatCard: {
    backgroundColor: '#9CD8EE',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20
  },
  sweatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6
  },
  sweatTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F'
  },
  sweatNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: '#181C1F',
    marginBottom: 4
  },
  sweatDesc: {
    fontSize: 12,
    color: '#344054',
    lineHeight: 16
  },
  finishMatchBtn: {
    backgroundColor: '#CCFF00',
    borderRadius: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 4
  },
  finishMatchBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: 0.5
  }
});
