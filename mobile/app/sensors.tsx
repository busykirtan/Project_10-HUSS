import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function SensorsScreen() {
  const router = useRouter();

  const [locationPerm, setLocationPerm] = useState(true);
  const [motionPerm, setMotionPerm] = useState(true);
  const [healthKitPerm, setHealthKitPerm] = useState(false);
  const [notificationPerm, setNotificationPerm] = useState(true);
  const [biometricPerm, setBiometricPerm] = useState(true);

  const handleToggle = (name: string, val: boolean, setter: (v: boolean) => void) => {
    setter(val);
    Alert.alert('Permission Updated', `${name} is now ${val ? 'ENABLED' : 'DISABLED'}.`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#181C1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sensors & Device Access</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Phase 1 Architecture Card */}
        <View style={styles.wearableCard}>
          <View style={styles.wearableTop}>
            <View style={styles.phoneBadge}>
              <MaterialIcons name="smartphone" size={16} color="#181C1F" />
              <Text style={styles.phoneBadgeText}>PHONE-FIRST ARCHITECTURE</Text>
            </View>
            <Text style={styles.phaseTag}>PHASE 1 ACTIVE</Text>
          </View>
          <Text style={styles.wearableTitle}>Smartphone Hardware Hub</Text>
          <Text style={styles.wearableSub}>
            All GPS route calculations, step counts, audio nudges, and rest timers run entirely on your phone hardware. Smartwatch sync is in Phase 2 standby.
          </Text>
        </View>

        {/* Permissions List */}
        <Text style={styles.sectionTitle}>Hardware & Sensor Toggles</Text>

        {/* 1. Location & GPS */}
        <View style={styles.permissionCard}>
          <View style={[styles.permIconBox, { backgroundColor: '#E0F2FE' }]}>
            <MaterialIcons name="location-on" size={24} color="#0284C7" />
          </View>
          <View style={styles.permTextBox}>
            <Text style={styles.permTitle}>Precise Location & GPS</Text>
            <Text style={styles.permDesc}>Required for live outdoor running pace, km splits, and route mapping</Text>
          </View>
          <Switch
            value={locationPerm}
            onValueChange={(v) => handleToggle('Location & GPS', v, setLocationPerm)}
            trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
            thumbColor={locationPerm ? '#181C1F' : '#FFFFFF'}
          />
        </View>

        {/* 2. Motion & Step Counter */}
        <View style={styles.permissionCard}>
          <View style={[styles.permIconBox, { backgroundColor: '#FEF3C7' }]}>
            <MaterialIcons name="directions-walk" size={24} color="#D97706" />
          </View>
          <View style={styles.permTextBox}>
            <Text style={styles.permTitle}>Motion & Pedometer</Text>
            <Text style={styles.permDesc}>Hardware step counting and cadence tracking without battery drain</Text>
          </View>
          <Switch
            value={motionPerm}
            onValueChange={(v) => handleToggle('Motion & Activity', v, setMotionPerm)}
            trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
            thumbColor={motionPerm ? '#181C1F' : '#FFFFFF'}
          />
        </View>

        {/* 3. Timed Vocal Notifications */}
        <View style={styles.permissionCard}>
          <View style={[styles.permIconBox, { backgroundColor: '#DCFCE7' }]}>
            <MaterialIcons name="notifications-active" size={24} color="#16A34A" />
          </View>
          <View style={styles.permTextBox}>
            <Text style={styles.permTitle}>Vocal Audio Notifications</Text>
            <Text style={styles.permDesc}>Plays "Huss! Huss! Huss! Hydrate!" and gym rest timer sound alerts</Text>
          </View>
          <Switch
            value={notificationPerm}
            onValueChange={(v) => handleToggle('Audio Notifications', v, setNotificationPerm)}
            trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
            thumbColor={notificationPerm ? '#181C1F' : '#FFFFFF'}
          />
        </View>

        {/* 4. HealthKit & Health Connect */}
        <View style={styles.permissionCard}>
          <View style={[styles.permIconBox, { backgroundColor: '#FEE2E2' }]}>
            <MaterialIcons name="favorite" size={24} color="#DC2626" />
          </View>
          <View style={styles.permTextBox}>
            <Text style={styles.permTitle}>HealthKit / Health Connect</Text>
            <Text style={styles.permDesc}>Optional sync with Apple Health or Google Health Connect</Text>
          </View>
          <Switch
            value={healthKitPerm}
            onValueChange={(v) => handleToggle('Health Store Sync', v, setHealthKitPerm)}
            trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
            thumbColor={healthKitPerm ? '#181C1F' : '#FFFFFF'}
          />
        </View>

        {/* 5. Biometric Lock */}
        <View style={styles.permissionCard}>
          <View style={[styles.permIconBox, { backgroundColor: '#F3E8FF' }]}>
            <MaterialIcons name="fingerprint" size={24} color="#9333EA" />
          </View>
          <View style={styles.permTextBox}>
            <Text style={styles.permTitle}>Face ID / Biometric Lock</Text>
            <Text style={styles.permDesc}>Protects your body weight and gym data from prying eyes</Text>
          </View>
          <Switch
            value={biometricPerm}
            onValueChange={(v) => handleToggle('Face ID Biometrics', v, setBiometricPerm)}
            trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
            thumbColor={biometricPerm ? '#181C1F' : '#FFFFFF'}
          />
        </View>

        {/* Secure Enclave Footer */}
        <View style={styles.enclaveCard}>
          <View style={styles.enclaveHeader}>
            <MaterialIcons name="verified-user" size={20} color="#059669" />
            <Text style={styles.enclaveTitle}>Hardware Secure Enclave</Text>
          </View>
          <Text style={styles.enclaveBody}>
            HUSS stores all athlete telemetry on device using AES-256 local database encryption. Zero biometric data, weights, or GPS coordinates are ever transmitted to third-party ad brokers.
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
  wearableCard: {
    backgroundColor: '#9CD8EE',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  wearableTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  phoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  phoneBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  phaseTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#181C1F'
  },
  wearableTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#181C1F',
    marginBottom: 6
  },
  wearableSub: {
    fontSize: 12,
    color: '#344054',
    lineHeight: 18
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#181C1F',
    marginBottom: 12
  },
  permissionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1
  },
  permIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  permTextBox: {
    flex: 1,
    marginRight: 10
  },
  permTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F'
  },
  permDesc: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  },
  enclaveCard: {
    backgroundColor: '#ECFDF5',
    borderRadius: 18,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0'
  },
  enclaveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6
  },
  enclaveTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065F46'
  },
  enclaveBody: {
    fontSize: 11,
    color: '#047857',
    lineHeight: 16
  }
});
