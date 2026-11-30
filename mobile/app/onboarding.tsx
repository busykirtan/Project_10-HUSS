import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';
import { HydrationEngine } from '../src/core/hydration/hydrationEngine.ts';

export default function OnboardingScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const currentUser = store.getUser();

  const [weightKg, setWeightKg] = useState(currentUser.weightKg);
  const [heightCm, setHeightCm] = useState(currentUser.heightCm);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(currentUser.gender);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [faceId, setFaceId] = useState(true);

  const baseHydrationMl = HydrationEngine.calculateBaseTargetMl(weightKg);

  const handleStepWeight = (delta: number) => {
    const next = +(weightKg + delta).toFixed(1);
    if (next >= 40 && next <= 250) {
      setWeightKg(next);
    }
  };

  const handleStepHeight = (delta: number) => {
    const next = heightCm + delta;
    if (next >= 120 && next <= 230) {
      setHeightCm(next);
    }
  };

  const handleLockInAndStart = () => {
    store.updateUser({
      weightKg,
      heightCm,
      gender,
      faceIdEnabled: faceId
    });

    Alert.alert(
      '🔥 Biometrics Locked In!',
      `Baseline Hydration Target set to ${baseHydrationMl} ml/day.\nWelcome to HUSS.`,
      [
        {
          text: 'ENTER COMMAND CENTER',
          onPress: () => router.replace('/(tabs)')
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Top Progress & Brand Badge */}
        <View style={styles.topBar}>
          <View style={styles.progressBarRow}>
            <View style={[styles.progressStep, styles.stepActive]} />
            <View style={[styles.progressStep, styles.stepActive]} />
            <View style={[styles.progressStep, styles.stepActive]} />
          </View>

          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoBadgeText}>HUSS</Text>
            </View>
            <Text style={styles.taglineText}>HUSS HUSS HUSS</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.heroTitle}>Biometric Baseline</Text>
        <Text style={styles.heroSub}>
          Calibrate your physical blueprint to calculate exact daily fluid and macro requirements.
        </Text>

        {/* Biological Profile Selector */}
        <View style={styles.cardBox}>
          <Text style={styles.cardBoxTitle}>BIOLOGICAL PROFILE</Text>
          <View style={styles.genderRow}>
            {(['male', 'female', 'other'] as const).map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.genderPill, gender === g && styles.genderPillActive]}
                onPress={() => setGender(g)}
              >
                <Text style={[styles.genderPillText, gender === g && styles.genderPillTextActive]}>
                  {g.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Weight Stepper Card */}
        <View style={styles.cardBox}>
          <View style={styles.cardBoxHeaderRow}>
            <Text style={styles.cardBoxTitle}>BODY WEIGHT</Text>
            <TouchableOpacity 
              style={styles.unitToggle}
              onPress={() => setUnitSystem(unitSystem === 'metric' ? 'imperial' : 'metric')}
            >
              <Text style={styles.unitToggleText}>{unitSystem === 'metric' ? 'KG' : 'LBS'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.stepperCenter}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => handleStepWeight(-0.5)}>
              <MaterialIcons name="remove" size={24} color="#181C1F" />
            </TouchableOpacity>

            <View style={styles.valueDisplay}>
              <Text style={styles.bigNumber}>{weightKg}</Text>
              <Text style={styles.unitText}>{unitSystem === 'metric' ? 'KG' : 'LBS'}</Text>
            </View>

            <TouchableOpacity style={styles.stepBtn} onPress={() => handleStepWeight(0.5)}>
              <MaterialIcons name="add" size={24} color="#181C1F" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Height Stepper Card */}
        <View style={styles.cardBox}>
          <View style={styles.cardBoxHeaderRow}>
            <Text style={styles.cardBoxTitle}>HEIGHT</Text>
            <Text style={styles.unitToggleText}>CM</Text>
          </View>

          <View style={styles.stepperCenter}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => handleStepHeight(-1)}>
              <MaterialIcons name="remove" size={24} color="#181C1F" />
            </TouchableOpacity>

            <View style={styles.valueDisplay}>
              <Text style={styles.bigNumber}>{heightCm}</Text>
              <Text style={styles.unitText}>CM</Text>
            </View>

            <TouchableOpacity style={styles.stepBtn} onPress={() => handleStepHeight(1)}>
              <MaterialIcons name="add" size={24} color="#181C1F" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Live Base Hydration Calculation */}
        <View style={styles.hydrationResultCard}>
          <View style={styles.hydrTop}>
            <MaterialIcons name="water-drop" size={20} color="#181C1F" />
            <Text style={styles.hydrResultTitle}>Live Baseline Hydration</Text>
          </View>
          <Text style={styles.hydrNumber}>{baseHydrationMl} <Text style={styles.hydrUnit}>ml / day</Text></Text>
          <Text style={styles.hydrFormulaText}>
            Scientific baseline: {weightKg} kg × 35 ml/kg = {baseHydrationMl} ml. Workouts and ambient heat will dynamically add sweat surcharges.
          </Text>
        </View>

        {/* Face ID Toggle */}
        <View style={styles.faceIdCard}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.faceIdTitle}>Enable Biometric Enclave</Text>
            <Text style={styles.faceIdSub}>Protect health stats with Face ID / Fingerprint</Text>
          </View>
          <Switch
            value={faceId}
            onValueChange={setFaceId}
            trackColor={{ false: '#D0D5DD', true: '#181C1F' }}
            thumbColor={faceId ? '#CCFF00' : '#FFFFFF'}
          />
        </View>

        {/* White Pill CTA */}
        <TouchableOpacity style={styles.ctaButton} onPress={handleLockInAndStart}>
          <Text style={styles.ctaButtonText}>LOCK IT IN & START 🔥</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9CD8EE'
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 10
  },
  topBar: {
    marginBottom: 20
  },
  progressBarRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16
  },
  progressStep: {
    flex: 1,
    height: 4,
    borderRadius: 2
  },
  stepActive: {
    backgroundColor: '#181C1F'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  logoBadge: {
    backgroundColor: '#181C1F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  logoBadgeText: {
    color: '#CCFF00',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1
  },
  taglineText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -0.5,
    marginBottom: 6
  },
  heroSub: {
    fontSize: 14,
    color: '#243038',
    lineHeight: 20,
    marginBottom: 20,
    fontWeight: '500'
  },
  cardBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14
  },
  cardBoxHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  cardBoxTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#344054',
    letterSpacing: 0.8
  },
  unitToggle: {
    backgroundColor: '#181C1F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  unitToggleText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#CCFF00'
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10
  },
  genderPill: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 14
  },
  genderPillActive: {
    backgroundColor: '#181C1F'
  },
  genderPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#344054'
  },
  genderPillTextActive: {
    color: '#CCFF00'
  },
  stepperCenter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2
  },
  valueDisplay: {
    alignItems: 'center'
  },
  bigNumber: {
    fontSize: 44,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: -1
  },
  unitText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#667085',
    letterSpacing: 0.5
  },
  hydrationResultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  hydrTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  hydrResultTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F'
  },
  hydrNumber: {
    fontSize: 28,
    fontWeight: '900',
    color: '#181C1F',
    marginVertical: 4
  },
  hydrUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284C7'
  },
  hydrFormulaText: {
    fontSize: 11,
    color: '#475467',
    lineHeight: 16
  },
  faceIdCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  faceIdTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#181C1F'
  },
  faceIdSub: {
    fontSize: 11,
    color: '#475467',
    marginTop: 2
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: 0.5
  }
});
