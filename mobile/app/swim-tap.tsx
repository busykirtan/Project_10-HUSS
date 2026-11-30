import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';
import { SwimmingEngine, WaterSplashLockController } from '../src/core/swimming/swimmingEngine.ts';
import type { SwimmingSession } from '../src/core/types/index.ts';

export default function SwimTapScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();

  const [poolLengthM, setPoolLengthM] = useState<25 | 50>(25);
  const [laps, setLaps] = useState(44);
  const [elapsedSeconds, setElapsedSeconds] = useState(1320); // 22:00
  const [strokeCount, setStrokeCount] = useState(18);
  const [poolTempC, setPoolTempC] = useState(27);
  const [isLocked, setIsLocked] = useState(true);
  const [unlockProgress, setUnlockProgress] = useState(0);

  const lockControllerRef = useRef(new WaterSplashLockController());
  const unlockTimerRef = useRef<any>(null);

  // Timer loop
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const totalDistanceM = laps * poolLengthM;
  const avgSecondsPerLap = laps > 0 ? elapsedSeconds / laps : 25;
  const swolf = SwimmingEngine.calculateSwolf(avgSecondsPerLap, strokeCount);
  const swolfRating = SwimmingEngine.classifySwolfEfficiency(swolf);
  const sweatLossMl = SwimmingEngine.estimateSweatLossMl(elapsedSeconds / 60, poolTempC);

  const handlePoolsideTap = () => {
    const accepted = lockControllerRef.current.registerTap(Date.now());
    if (accepted) {
      setLaps(prev => prev + 1);
    } else {
      Alert.alert('Tap Debounced', 'High-frequency water droplet splash rejected.');
    }
  };

  const handleStartUnlockPress = () => {
    let progress = 0;
    setUnlockProgress(0);
    unlockTimerRef.current = setInterval(() => {
      progress += 10;
      setUnlockProgress(progress);
      if (progress >= 100) {
        clearInterval(unlockTimerRef.current!);
        setIsLocked(false);
        lockControllerRef.current.unlock();
        setUnlockProgress(0);
      }
    }, 100);
  };

  const handleCancelUnlockPress = () => {
    if (unlockTimerRef.current) {
      clearInterval(unlockTimerRef.current);
    }
    setUnlockProgress(0);
  };

  const handleFinishSwim = () => {
    const session: SwimmingSession = {
      id: `swim_${Date.now()}`,
      startTime: new Date(Date.now() - elapsedSeconds * 1000).toISOString(),
      endTime: new Date().toISOString(),
      poolLengthM,
      lapsCompleted: laps,
      totalDistanceM,
      durationSeconds: elapsedSeconds,
      strokeType: 'freestyle',
      avgSwolf: swolf,
      sweatLossMl
    };

    store.recordSwimmingSession(session);

    Alert.alert(
      '🏊 Swim Session Saved!',
      `Laps: ${laps} (${totalDistanceM}m)\nSWOLF: ${swolf} (${swolfRating.toUpperCase()})\nSweat Loss: +${sweatLossMl}ml added to daily hydration!`,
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

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color="#181C1F" />
        </TouchableOpacity>
        <View style={styles.poolInfoBadge}>
          <MaterialIcons name="pool" size={16} color="#0284C7" />
          <Text style={styles.poolInfoText}>{poolLengthM}m Pool • {poolTempC}°C</Text>
        </View>
        <TouchableOpacity 
          style={styles.poolToggle} 
          onPress={() => setPoolLengthM(poolLengthM === 25 ? 50 : 25)}
        >
          <Text style={styles.poolToggleText}>{poolLengthM === 25 ? 'Switch 50m' : 'Switch 25m'}</Text>
        </TouchableOpacity>
      </View>

      {/* Main Big Metric Card */}
      <View style={styles.metricCard}>
        <View style={styles.metricTop}>
          <Text style={styles.metricSub}>TOTAL DISTANCE</Text>
          <Text style={styles.distanceNum}>{totalDistanceM} <Text style={styles.distanceUnit}>METERS</Text></Text>
        </View>

        <View style={styles.twoColumnStats}>
          <View style={styles.statColumn}>
            <Text style={styles.columnLabel}>ELAPSED TIME</Text>
            <Text style={styles.columnValue}>{formatTime(elapsedSeconds)}</Text>
          </View>
          <View style={styles.statColumn}>
            <Text style={styles.columnLabel}>SWOLF SCORE</Text>
            <Text style={styles.columnValue}>{swolf} <Text style={styles.swolfTag}>({swolfRating.toUpperCase()})</Text></Text>
          </View>
        </View>
      </View>

      {/* GIANT POOLSIDE TAP ZONE */}
      <TouchableOpacity 
        style={styles.giantTapZone} 
        activeOpacity={0.8}
        onPress={handlePoolsideTap}
      >
        <View style={styles.tapRipple}>
          <Text style={styles.lapNumber}>{laps}</Text>
          <Text style={styles.lapWord}>LAPS COMPLETED</Text>
          <View style={styles.tapPromptRow}>
            <MaterialIcons name="touch-app" size={28} color="#181C1F" />
            <Text style={styles.tapPromptText}>TAP POOLSIDE TO ADD LAP</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Water-Splash Screen Lock & Safety Dock */}
      <View style={styles.bottomDock}>
        {isLocked ? (
          <TouchableOpacity 
            style={styles.lockBar}
            activeOpacity={0.9}
            onPressIn={handleStartUnlockPress}
            onPressOut={handleCancelUnlockPress}
          >
            <MaterialIcons name="lock" size={20} color="#CCFF00" />
            <Text style={styles.lockBarText}>
              {unlockProgress > 0 ? `HOLDING TO UNLOCK (${unlockProgress}%)` : 'HOLD 3 SECONDS TO UNLOCK HUD'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.unlockedActions}>
            <TouchableOpacity style={styles.reLockBtn} onPress={() => setIsLocked(true)}>
              <MaterialIcons name="lock" size={18} color="#181C1F" />
              <Text style={styles.reLockText}>Lock Screen</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.finishSwimBtn} onPress={handleFinishSwim}>
              <MaterialIcons name="sports-score" size={20} color="#181C1F" />
              <Text style={styles.finishSwimText}>FINISH SWIM (+{sweatLossMl}ml)</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9CD8EE'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  poolInfoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14
  },
  poolInfoText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  poolToggle: {
    backgroundColor: '#1E2326',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12
  },
  poolToggleText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#CCFF00'
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 20,
    marginTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  metricTop: {
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F4F7',
    paddingBottom: 14,
    marginBottom: 14
  },
  metricSub: {
    fontSize: 11,
    fontWeight: '800',
    color: '#98A2B3',
    letterSpacing: 1
  },
  distanceNum: {
    fontSize: 44,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -1,
    marginTop: 2
  },
  distanceUnit: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0284C7'
  },
  twoColumnStats: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  statColumn: {
    alignItems: 'center'
  },
  columnLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#98A2B3',
    letterSpacing: 0.5
  },
  columnValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#181C1F',
    marginTop: 4
  },
  swolfTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669'
  },
  giantTapZone: {
    flex: 1,
    margin: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    elevation: 4
  },
  tapRipple: {
    alignItems: 'center'
  },
  lapNumber: {
    fontSize: 96,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -2
  },
  lapWord: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0284C7',
    letterSpacing: 1,
    marginBottom: 20
  },
  tapPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#CCFF00',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20
  },
  tapPromptText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  bottomDock: {
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  lockBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1E2326',
    borderRadius: 20,
    paddingVertical: 16
  },
  lockBarText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5
  },
  unlockedActions: {
    flexDirection: 'row',
    gap: 10
  },
  reLockBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  reLockText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F'
  },
  finishSwimBtn: {
    flex: 1,
    backgroundColor: '#1E2326',
    paddingVertical: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  finishSwimText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#CCFF00'
  }
});
