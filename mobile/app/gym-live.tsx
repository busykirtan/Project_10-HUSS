import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { GymEngine, RestTimerController } from '../src/core/workouts/gymEngine.ts';
import { HussStore } from '../src/storage/storageEngine.ts';
import { AudioEngine } from '../src/core/audio/audioEngine.ts';

export default function LiveGymTrackerScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();

  // Session State
  const [elapsedSeconds, setElapsedSeconds] = useState(2052); // 34:12
  const [totalVolumeKg, setTotalVolumeKg] = useState(3840);
  const [heartRate, setHeartRate] = useState(138);

  // Set 3 State
  const [setKg, setSetKg] = useState(85);
  const [setReps, setSetReps] = useState(8);
  const [set3Completed, setSet3Completed] = useState(false);

  // Rest Timer State
  const [restTimer, setRestTimer] = useState<RestTimerController>(new RestTimerController(84));
  const [restDisplay, setRestDisplay] = useState('01:24');
  const [restActive, setRestActive] = useState(false);

  // Elapsed workout timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Rest timer countdown
  useEffect(() => {
    if (!restActive) return;
    const interval = setInterval(() => {
      const isFinished = restTimer.tick();
      setRestDisplay(restTimer.getFormattedTime());
      const remaining = restTimer.getRemainingSeconds();
      if (remaining <= 3 && remaining > 0) {
        AudioEngine.playRestCountdownBeep(remaining);
      }
      if (isFinished) {
        AudioEngine.playRestCountdownBeep(0);
        setRestActive(false);
        Alert.alert("🔔 Rest Over!", "Time for Set 4. Stay locked in!");
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [restActive, restTimer]);

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleLogSet3 = () => {
    if (set3Completed) return;
    setSet3Completed(true);
    const setVolume = setKg * setReps;
    setTotalVolumeKg(prev => prev + setVolume);

    // Check PR
    const isPR = GymEngine.isPersonalRecord(setKg, setReps, 100);

    // Start Rest Timer
    restTimer.reset(90);
    restTimer.start();
    setRestDisplay('01:30');
    setRestActive(true);

    if (isPR) {
      AudioEngine.playPrFanfare();
      Alert.alert("🔥 PERSONAL RECORD!", `New estimated 1RM: ${GymEngine.calculateEstimatedOneRepMax(setKg, setReps)}kg!`);
    }
  };

  const handleFinishWorkout = () => {
    Alert.alert(
      "Finish Workout?",
      `Total Volume: ${totalVolumeKg.toLocaleString()}kg lifted. +400ml sweat loss surcharge will be added to your hydration target.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finish & Lock In",
          style: "destructive",
          onPress: () => {
            store.addWorkoutSweatSurcharge(400);
            router.replace('/(tabs)/hydration');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={20} color="#181C1F" />
        </TouchableOpacity>
        
        {/* Session Telemetry Pill */}
        <View style={styles.sessionPill}>
          <Text style={styles.sessionPillText}>⏱ {formatElapsed(elapsedSeconds)}</Text>
          <Text style={styles.sessionPillDivider}>•</Text>
          <Text style={styles.sessionPillText}>🏋 {totalVolumeKg.toLocaleString()} kg</Text>
          <Text style={styles.sessionPillDivider}>•</Text>
          <Text style={styles.sessionPillText}>❤️ {heartRate} bpm</Text>
        </View>

        <TouchableOpacity 
          style={styles.finishPill}
          onPress={handleFinishWorkout}
        >
          <Text style={styles.finishPillText}>Finish</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Active Exercise Card */}
        <View style={styles.exerciseCard}>
          <View style={styles.exerciseHeader}>
            <View>
              <Text style={styles.exerciseIndexLabel}>EXERCISE 2 OF 5</Text>
              <Text style={styles.exerciseName}>Barbell Incline Bench Press</Text>
              <Text style={styles.ghostText}>Last week: 82.5 kg × 8 reps</Text>
            </View>
            <View style={styles.exerciseIconCircle}>
              <MaterialIcons name="fitness-center" size={22} color="#181C1F" />
            </View>
          </View>

          {/* Sets Table Header */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableColHeader, { flex: 0.8 }]}>SET</Text>
            <Text style={[styles.tableColHeader, { flex: 1.5 }]}>PREVIOUS</Text>
            <Text style={[styles.tableColHeader, { flex: 1.5 }]}>WEIGHT (KG)</Text>
            <Text style={[styles.tableColHeader, { flex: 1.2 }]}>REPS</Text>
            <Text style={[styles.tableColHeader, { flex: 1, textAlign: 'right' }]}>CHECK</Text>
          </View>

          {/* Set 1 (Completed) */}
          <View style={styles.setRowCompleted}>
            <Text style={[styles.setCellText, { flex: 0.8 }]}>1</Text>
            <Text style={[styles.setCellSub, { flex: 1.5 }]}>80 kg × 10</Text>
            <Text style={[styles.setCellText, { flex: 1.5 }]}>80 kg</Text>
            <Text style={[styles.setCellText, { flex: 1.2 }]}>10</Text>
            <View style={[styles.checkCircleDone, { flex: 1, alignItems: 'flex-end' }]}>
              <View style={styles.greenCheckBadge}>
                <MaterialIcons name="check" size={14} color="#181C1F" />
              </View>
            </View>
          </View>

          {/* Set 2 (Completed) */}
          <View style={styles.setRowCompleted}>
            <Text style={[styles.setCellText, { flex: 0.8 }]}>2</Text>
            <Text style={[styles.setCellSub, { flex: 1.5 }]}>82.5 kg × 8</Text>
            <Text style={[styles.setCellText, { flex: 1.5 }]}>82.5 kg</Text>
            <Text style={[styles.setCellText, { flex: 1.2 }]}>8</Text>
            <View style={[styles.checkCircleDone, { flex: 1, alignItems: 'flex-end' }]}>
              <View style={styles.greenCheckBadge}>
                <MaterialIcons name="check" size={14} color="#181C1F" />
              </View>
            </View>
          </View>

          {/* Set 3 (ACTIVE SET) */}
          <View style={[styles.setRowActive, set3Completed && styles.setRowCompleted]}>
            <Text style={[styles.setCellTextBold, { flex: 0.8 }]}>3</Text>
            <Text style={[styles.setCellSub, { flex: 1.5 }]}>85 kg × 6</Text>
            
            {/* Weight Stepper */}
            <View style={[styles.stepperContainer, { flex: 1.5 }]}>
              <TouchableOpacity 
                style={styles.stepBtn} 
                onPress={() => !set3Completed && setSetKg(k => Math.max(20, k - 2.5))}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.stepperVal}>{setKg}</Text>
              <TouchableOpacity 
                style={styles.stepBtn} 
                onPress={() => !set3Completed && setSetKg(k => k + 2.5)}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Reps Stepper */}
            <View style={[styles.stepperContainer, { flex: 1.2 }]}>
              <TouchableOpacity 
                style={styles.stepBtn} 
                onPress={() => !set3Completed && setSetReps(r => Math.max(1, r - 1))}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.stepperVal}>{setReps}</Text>
              <TouchableOpacity 
                style={styles.stepBtn} 
                onPress={() => !set3Completed && setSetReps(r => r + 1)}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Checkmark or Status */}
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              {set3Completed ? (
                <View style={styles.greenCheckBadge}>
                  <MaterialIcons name="check" size={14} color="#181C1F" />
                </View>
              ) : (
                <View style={styles.pendingCircle} />
              )}
            </View>
          </View>

          {/* Log Set 3 Button */}
          <TouchableOpacity 
            style={[styles.logSetCTA, set3Completed && styles.logSetCTADone]}
            onPress={handleLogSet3}
            disabled={set3Completed}
          >
            <MaterialIcons 
              name={set3Completed ? "check-circle" : "add-task"} 
              size={20} 
              color={set3Completed ? "#FFFFFF" : "#181C1F"} 
            />
            <Text style={[styles.logSetCTAText, set3Completed && { color: '#FFFFFF' }]}>
              {set3Completed ? "SET 3 LOGGED" : "LOG SET 3"}
            </Text>
          </TouchableOpacity>

          {/* Set 4 (Upcoming) */}
          <View style={styles.setRowUpcoming}>
            <Text style={[styles.setCellTextDim, { flex: 0.8 }]}>4</Text>
            <Text style={[styles.setCellSub, { flex: 1.5 }]}>85 kg × 6</Text>
            <Text style={[styles.setCellTextDim, { flex: 1.5 }]}>85 kg</Text>
            <Text style={[styles.setCellTextDim, { flex: 1.2 }]}>6</Text>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <View style={styles.dimDot} />
            </View>
          </View>

        </View>

      </ScrollView>

      {/* Floating Rest Countdown Timer Dock */}
      <View style={styles.floatingRestDock}>
        <View style={styles.restLeft}>
          <View style={styles.timerPulseCircle}>
            <MaterialIcons name="timer" size={18} color="#BCE25C" />
          </View>
          <View>
            <Text style={styles.restLabel}>REST TIMER</Text>
            <Text style={styles.restClockText}>{restDisplay}</Text>
          </View>
        </View>

        <View style={styles.restRight}>
          <TouchableOpacity 
            style={styles.addTimePill}
            onPress={() => restTimer.addSeconds(30)}
          >
            <Text style={styles.addTimePillText}>+30s</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.skipPill}
            onPress={() => {
              restTimer.skip();
              setRestActive(false);
              setRestDisplay('00:00');
            }}
          >
            <Text style={styles.skipPillText}>Skip</Text>
          </TouchableOpacity>
        </View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF2F5'
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sessionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6
  },
  sessionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F'
  },
  sessionPillDivider: {
    color: '#CFD8DE'
  },
  finishPill: {
    backgroundColor: '#EB7450',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20
  },
  finishPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5',
    paddingBottom: 16,
    marginBottom: 16
  },
  exerciseIndexLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5C666D',
    letterSpacing: 0.5
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F',
    marginTop: 2
  },
  ghostText: {
    fontSize: 12,
    color: '#5C666D',
    marginTop: 4
  },
  exerciseIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2F5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4
  },
  tableColHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5C666D',
    letterSpacing: 0.5
  },
  setRowCompleted: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5'
  },
  setRowActive: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#9CD8EE',
    backgroundColor: '#F7FAFC',
    borderRadius: 14,
    paddingHorizontal: 8,
    marginVertical: 8
  },
  setRowUpcoming: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    opacity: 0.4
  },
  setCellText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#181C1F'
  },
  setCellTextBold: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F'
  },
  setCellTextDim: {
    fontSize: 14,
    color: '#5C666D'
  },
  setCellSub: {
    fontSize: 12,
    color: '#5C666D'
  },
  greenCheckBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#BCE25C',
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkCircleDone: {
    justifyContent: 'center'
  },
  pendingCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CFD8DE'
  },
  dimDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CFD8DE'
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  stepBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8EC'
  },
  stepBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#181C1F',
    lineHeight: 16
  },
  stepperVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F',
    minWidth: 24,
    textAlign: 'center'
  },
  logSetCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#BCE25C',
    borderRadius: 16,
    paddingVertical: 14,
    gap: 8,
    marginVertical: 14
  },
  logSetCTADone: {
    backgroundColor: '#1E2326'
  },
  logSetCTAText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  floatingRestDock: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    backgroundColor: '#1E2326',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8
  },
  restLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  timerPulseCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(188, 226, 92, 0.15)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  restLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#9CD8EE',
    letterSpacing: 0.5
  },
  restClockText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace'
  },
  restRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  addTimePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14
  },
  addTimePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  skipPill: {
    backgroundColor: '#9CD8EE',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14
  },
  skipPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#181C1F'
  }
});
