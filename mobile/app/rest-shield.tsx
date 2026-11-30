import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';

export default function RestShieldScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const user = store.getUser();

  const [shieldActive, setShieldActive] = useState(false);
  const [shieldType, setShieldType] = useState<'rest_day' | 'sickness'>('rest_day');

  const handleToggleShield = (type: 'rest_day' | 'sickness') => {
    setShieldType(type);
    setShieldActive(true);
    Alert.alert(
      '🛡️ Streak Shield Activated!',
      `Your ${user.streakDays}-day streak is frozen and protected for today (${type === 'rest_day' ? 'Planned Muscle Recovery' : 'Sickness / Injury'}). Rest with zero guilt!`
    );
  };

  const handleDeactivate = () => {
    setShieldActive(false);
    Alert.alert('Shield Deactivated', 'Back to active training mode.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#181C1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rest & Sickness Shield</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Shield Status Hero Card */}
        <View style={[styles.heroCard, shieldActive ? styles.heroCardActive : styles.heroCardInactive]}>
          <View style={styles.shieldIconCircle}>
            <MaterialIcons
              name={shieldActive ? 'security' : 'shield'}
              size={48}
              color={shieldActive ? '#CCFF00' : '#9CD8EE'}
            />
          </View>
          <Text style={styles.heroStatusTitle}>
            {shieldActive ? 'STREAK PROTECTED TODAY' : 'SHIELD ON STANDBY'}
          </Text>
          <Text style={styles.heroStatusSub}>
            {shieldActive
              ? `Your ${user.streakDays}-day streak will not break at midnight.`
              : 'Taking today off? Activate the shield to protect your streak.'}
          </Text>

          {shieldActive && (
            <TouchableOpacity style={styles.deactivateBtn} onPress={handleDeactivate}>
              <Text style={styles.deactivateBtnText}>Deactivate Shield</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 1-Tap Shield Options */}
        <Text style={styles.sectionTitle}>Choose Your Shield</Text>

        {/* Option 1: Rest Day */}
        <TouchableOpacity
          style={[styles.shieldOptionCard, shieldActive && shieldType === 'rest_day' && styles.optionSelected]}
          onPress={() => handleToggleShield('rest_day')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#E0F2FE' }]}>
            <MaterialIcons name="bedtime" size={24} color="#0284C7" />
          </View>
          <View style={styles.optionTextBox}>
            <View style={styles.optionTitleRow}>
              <Text style={styles.optionTitle}>Planned Rest & Recovery</Text>
              <View style={styles.bankPill}>
                <Text style={styles.bankPillText}>2 Left This Week</Text>
              </View>
            </View>
            <Text style={styles.optionDesc}>
              For CNS recharge, connective tissue healing, and glycogen reloading after heavy sessions.
            </Text>
          </View>
        </TouchableOpacity>

        {/* Option 2: Sickness Shield */}
        <TouchableOpacity
          style={[styles.shieldOptionCard, shieldActive && shieldType === 'sickness' && styles.optionSelected]}
          onPress={() => handleToggleShield('sickness')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FEE2E2' }]}>
            <MaterialIcons name="medical-services" size={24} color="#DC2626" />
          </View>
          <View style={styles.optionTextBox}>
            <View style={styles.optionTitleRow}>
              <Text style={styles.optionTitle}>Sickness / Injury Shield</Text>
              <View style={[styles.bankPill, { backgroundColor: '#FEE2E2' }]}>
                <Text style={[styles.bankPillText, { color: '#DC2626' }]}>3 Days Banked</Text>
              </View>
            </View>
            <Text style={styles.optionDesc}>
              Fever, flu, or acute joint strain. Never force a workout when the immune system is fighting.
            </Text>
          </View>
        </TouchableOpacity>

        {/* Scientific Philosophy Card */}
        <View style={styles.philosophyCard}>
          <View style={styles.philosophyHeader}>
            <MaterialIcons name="lightbulb" size={20} color="#F59E0B" />
            <Text style={styles.philosophyTitle}>The Huss Anti-Burnout Law</Text>
          </View>
          <Text style={styles.philosophyBody}>
            Traditional fitness apps shame athletes when life happens, resetting a 100-day streak to 0 over a flu or scheduled rest day.
            {'\n\n'}
            In HUSS, intelligent recovery is part of the training cycle. Protein synthesis and strength adaptations occur while resting, not while lifting.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF2F5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#181C1F'
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3
  },
  heroCardActive: {
    backgroundColor: '#1E2326'
  },
  heroCardInactive: {
    backgroundColor: '#FFFFFF'
  },
  shieldIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  heroStatusTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 6
  },
  heroStatusSub: {
    fontSize: 13,
    color: '#D0D5DD',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20
  },
  deactivateBtn: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14
  },
  deactivateBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#181C1F',
    marginBottom: 12
  },
  shieldOptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  optionSelected: {
    borderColor: '#CCFF00',
    backgroundColor: '#FAFDF0'
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  optionTextBox: {
    flex: 1
  },
  optionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#181C1F'
  },
  bankPill: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  bankPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0284C7'
  },
  optionDesc: {
    fontSize: 12,
    color: '#667085',
    lineHeight: 16
  },
  philosophyCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    padding: 18,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FEF3C7'
  },
  philosophyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8
  },
  philosophyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#92400E'
  },
  philosophyBody: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 18
  }
});
