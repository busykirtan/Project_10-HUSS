import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../../src/storage/storageEngine.ts';
import type { ToneMode } from '../../src/core/types/index.ts';

export default function ProfileTabScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const [user, setUser] = useState(store.getUser());
  const [faceId, setFaceId] = useState(user.faceIdEnabled);

  const handleToneChange = (tone: ToneMode) => {
    const updated = store.updateUser({ toneMode: tone });
    setUser(updated);
    Alert.alert('Tone Mode Updated', `Vocal nudges set to "${tone.toUpperCase()}".`);
  };

  const handleToggleFaceId = (val: boolean) => {
    setFaceId(val);
    store.updateUser({ faceIdEnabled: val });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Athlete Profile</Text>
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>🔥 {user.streakDays}d Streak</Text>
          </View>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarCircle}>
              <MaterialIcons name="person" size={36} color="#181C1F" />
            </View>
            <View style={styles.athleteInfo}>
              <Text style={styles.athleteName}>{user.name}</Text>
              <Text style={styles.athleteRank}>{user.rank}</Text>
              <Text style={styles.athleteBio}>{user.heightCm} cm • {user.weightKg} kg • Male</Text>
            </View>
          </View>

          <View style={styles.profileDivider} />

          {/* Quick Metrics */}
          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>ACTIVE STREAK</Text>
              <Text style={styles.metricVal}>{user.streakDays} Days</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>BASE FLUID</Text>
              <Text style={styles.metricVal}>{Math.round(user.weightKg * 35)} ml</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>PRIVACY</Text>
              <Text style={styles.metricVal}>Enclave AES</Text>
            </View>
          </View>
        </View>

        {/* Vocal Tone Persona Selector */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionCardTitle}>Vocal Nudge Persona</Text>
          <Text style={styles.sectionCardSub}>Voice style for "Huss! Huss! Huss! Hydrate!" shoutouts</Text>

          <View style={styles.tonesGrid}>
            {(['coach', 'drill_sergeant', 'friendly', 'minimalist'] as const).map((t) => {
              const isSelected = user.toneMode === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.tonePill, isSelected && styles.tonePillActive]}
                  onPress={() => handleToneChange(t)}
                >
                  <Text style={[styles.tonePillText, isSelected && styles.tonePillTextActive]}>
                    {t === 'drill_sergeant' ? 'Drill Sergeant ⚡' : t === 'coach' ? 'Coach 🔥' : t === 'friendly' ? 'Friendly 🤝' : 'Minimalist ⏱️'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Core Feature Hub Links */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionCardTitle}>Huss Action Centers</Text>

          {/* Rest Day / Sickness Shield */}
          <TouchableOpacity style={styles.actionMenuRow} onPress={() => router.push('/rest-shield')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#E0F2FE' }]}>
              <MaterialIcons name="shield" size={20} color="#0284C7" />
            </View>
            <View style={styles.actionTextBox}>
              <Text style={styles.actionTitle}>Rest Day & Sickness Shield</Text>
              <Text style={styles.actionDesc}>Protect your 14-day streak with 1-tap rest activation</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#98A2B3" />
          </TouchableOpacity>

          {/* Vocal Audio Nudges Hub */}
          <TouchableOpacity style={styles.actionMenuRow} onPress={() => router.push('/vocal-nudges')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FEF3C7' }]}>
              <MaterialIcons name="volume-up" size={20} color="#D97706" />
            </View>
            <View style={styles.actionTextBox}>
              <Text style={styles.actionTitle}>Vocal Audio Nudges Hub</Text>
              <Text style={styles.actionDesc}>Listen to vocal audio samples & configure interval timers</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#98A2B3" />
          </TouchableOpacity>

          {/* Sunday HUSS Wrapped */}
          <TouchableOpacity style={styles.actionMenuRow} onPress={() => router.push('/sunday-wrapped')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#DCFCE7' }]}>
              <MaterialIcons name="auto-awesome" size={20} color="#16A34A" />
            </View>
            <View style={styles.actionTextBox}>
              <Text style={styles.actionTitle}>Sunday HUSS Wrapped</Text>
              <Text style={styles.actionDesc}>View weekly athletic recap stories and shareable card</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#98A2B3" />
          </TouchableOpacity>

          {/* Sensors & Hardware Access */}
          <TouchableOpacity style={styles.actionMenuRow} onPress={() => router.push('/sensors')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#F3E8FF' }]}>
              <MaterialIcons name="sensors" size={20} color="#9333EA" />
            </View>
            <View style={styles.actionTextBox}>
              <Text style={styles.actionTitle}>Sensors & Device Permissions</Text>
              <Text style={styles.actionDesc}>GPS, motion step counter, health store permissions</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#98A2B3" />
          </TouchableOpacity>

          {/* Re-Calibrate Biometrics */}
          <TouchableOpacity style={[styles.actionMenuRow, { borderBottomWidth: 0 }]} onPress={() => router.push('/onboarding')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FEE2E2' }]}>
              <MaterialIcons name="tune" size={20} color="#DC2626" />
            </View>
            <View style={styles.actionTextBox}>
              <Text style={styles.actionTitle}>Re-calibrate Biometrics</Text>
              <Text style={styles.actionDesc}>Adjust weight, height, or base hydration baseline</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color="#98A2B3" />
          </TouchableOpacity>
        </View>

        {/* Security & Privacy Settings */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionCardTitle}>Security & Privacy</Text>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.switchLabel}>Face ID / Biometric Lock</Text>
              <Text style={styles.switchSub}>Require authentication on app resume</Text>
            </View>
            <Switch
              value={faceId}
              onValueChange={handleToggleFaceId}
              trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
              thumbColor={faceId ? '#181C1F' : '#FFFFFF'}
            />
          </View>

          <View style={styles.privacyGuarantee}>
            <MaterialIcons name="lock" size={16} color="#059669" />
            <Text style={styles.privacyText}>
              AES-256 local encrypted storage. No gym workout or biometric data is ever sold or exfiltrated.
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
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
  streakBadge: {
    backgroundColor: '#CCFF00',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16
  },
  streakBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#181C1F'
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#9CD8EE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  athleteInfo: {
    flex: 1
  },
  athleteName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#181C1F'
  },
  athleteRank: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
    marginTop: 2
  },
  athleteBio: {
    fontSize: 12,
    color: '#667085',
    fontWeight: '500',
    marginTop: 2
  },
  profileDivider: {
    height: 1,
    backgroundColor: '#F2F4F7',
    marginVertical: 16
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  metricItem: {
    alignItems: 'center'
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#98A2B3',
    letterSpacing: 0.5
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F',
    marginTop: 2
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2
  },
  sectionCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#181C1F'
  },
  sectionCardSub: {
    fontSize: 12,
    color: '#667085',
    marginTop: 2,
    marginBottom: 12
  },
  tonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  tonePill: {
    backgroundColor: '#F2F4F7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14
  },
  tonePillActive: {
    backgroundColor: '#1E2326'
  },
  tonePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475467'
  },
  tonePillTextActive: {
    color: '#CCFF00'
  },
  actionMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F4F7'
  },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  actionTextBox: {
    flex: 1
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F'
  },
  actionDesc: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#181C1F'
  },
  switchSub: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  },
  privacyGuarantee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 12,
    marginTop: 8
  },
  privacyText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#065F46',
    flex: 1
  }
});
