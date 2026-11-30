import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';
import { HydrationEngine } from '../src/core/hydration/hydrationEngine.ts';
import { AudioEngine } from '../src/core/audio/audioEngine.ts';
import type { ToneMode } from '../src/core/types/index.ts';

export default function VocalNudgesScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const [user, setUser] = useState(store.getUser());

  const [intervalMinutes, setIntervalMinutes] = useState(45);
  const [dndOverride, setDndOverride] = useState(false);
  const [workoutAutoNudge, setWorkoutAutoNudge] = useState(true);

  const soundboardQuotes: { tone: ToneMode; label: string; phrase: string }[] = [
    {
      tone: 'coach',
      label: 'Coach Tone 🔥',
      phrase: 'Huss! Huss! Huss! Hydrate athlete! High water, high power.'
    },
    {
      tone: 'drill_sergeant',
      label: 'Drill Sergeant ⚡',
      phrase: 'DROP THAT WEIGHT AND DRINK! Huss! Huss! Huss! Hydrate immediately!'
    },
    {
      tone: 'friendly',
      label: 'Friendly Partner 🤝',
      phrase: 'Hey champion, time to sip some water and stay refreshed. Huss Huss Huss!'
    },
    {
      tone: 'minimalist',
      label: 'Minimalist ⏱️',
      phrase: 'Huss. Hydrate.'
    }
  ];

  const handlePlaySample = (item: { tone: ToneMode; label: string; phrase: string }) => {
    store.updateUser({ toneMode: item.tone });
    setUser(store.getUser());
    AudioEngine.playVocalShoutout(user.name, item.tone);
    Alert.alert(
      `🗣️ Playing "${item.label}"`,
      `"${item.phrase}"\n\n[Playing native vocal audio at phone media volume]`
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#181C1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vocal Audio Nudges</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.vocalTag}>
              <MaterialIcons name="campaign" size={16} color="#181C1F" />
              <Text style={styles.vocalTagText}>HUSS AUDIO ENGINE</Text>
            </View>
            <Text style={styles.activePersonaTag}>ACTIVE: {user.toneMode.toUpperCase()}</Text>
          </View>
          <Text style={styles.heroTitle}>Vocal Auditory Motivation</Text>
          <Text style={styles.heroSub}>
            Never look at a phone screen during intense sets. Huss plays crystal-clear vocal prompts at phone speaker volume.
          </Text>
        </View>

        {/* Interactive Soundboard */}
        <Text style={styles.sectionTitle}>Interactive Voice Soundboard</Text>
        <Text style={styles.sectionSub}>Tap to audition and set your preferred vocal coach</Text>

        <View style={styles.soundboardList}>
          {soundboardQuotes.map((item) => {
            const isSelected = user.toneMode === item.tone;
            return (
              <TouchableOpacity
                key={item.tone}
                style={[styles.sampleCard, isSelected && styles.sampleCardActive]}
                onPress={() => handlePlaySample(item)}
              >
                <View style={styles.sampleLeft}>
                  <View style={[styles.playCircle, isSelected && styles.playCircleActive]}>
                    <MaterialIcons name="play-arrow" size={24} color={isSelected ? '#181C1F' : '#FFFFFF'} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.sampleLabel, isSelected && styles.sampleLabelActive]}>{item.label}</Text>
                    <Text style={styles.sampleQuote} numberOfLines={2}>"{item.phrase}"</Text>
                  </View>
                </View>
                {isSelected && (
                  <View style={styles.selectedPill}>
                    <Text style={styles.selectedPillText}>DEFAULT</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Interval Settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.cardHeader}>Nudge Frequency</Text>
          <Text style={styles.cardSub}>How often should Huss vocalize when you haven't logged water?</Text>

          <View style={styles.intervalRow}>
            {[30, 45, 60, 90].map((mins) => (
              <TouchableOpacity
                key={mins}
                style={[styles.intervalBtn, intervalMinutes === mins && styles.intervalBtnActive]}
                onPress={() => setIntervalMinutes(mins)}
              >
                <Text style={[styles.intervalBtnText, intervalMinutes === mins && styles.intervalBtnTextActive]}>
                  {mins} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.switchTitle}>Post-Workout Auto-Nudge</Text>
              <Text style={styles.switchSub}>Vocalize immediately when gym, run, or swim finishes</Text>
            </View>
            <Switch
              value={workoutAutoNudge}
              onValueChange={setWorkoutAutoNudge}
              trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
              thumbColor={workoutAutoNudge ? '#181C1F' : '#FFFFFF'}
            />
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.switchTitle}>Critical Heat Override</Text>
              <Text style={styles.switchSub}>Allow audio when weather exceeds 33°C even on Silent switch</Text>
            </View>
            <Switch
              value={dndOverride}
              onValueChange={setDndOverride}
              trackColor={{ false: '#D0D5DD', true: '#CCFF00' }}
              thumbColor={dndOverride ? '#181C1F' : '#FFFFFF'}
            />
          </View>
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
    backgroundColor: '#9CD8EE',
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  vocalTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  vocalTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#181C1F',
    letterSpacing: 0.5
  },
  activePersonaTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#181C1F'
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#181C1F',
    marginBottom: 6
  },
  heroSub: {
    fontSize: 13,
    color: '#344054',
    lineHeight: 18
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#181C1F'
  },
  sectionSub: {
    fontSize: 12,
    color: '#667085',
    marginTop: 2,
    marginBottom: 14
  },
  soundboardList: {
    gap: 10,
    marginBottom: 20
  },
  sampleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  sampleCardActive: {
    borderColor: '#181C1F',
    backgroundColor: '#FAFDF0'
  },
  sampleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E2326',
    alignItems: 'center',
    justifyContent: 'center'
  },
  playCircleActive: {
    backgroundColor: '#CCFF00'
  },
  sampleLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#181C1F'
  },
  sampleLabelActive: {
    color: '#181C1F'
  },
  sampleQuote: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2,
    fontStyle: 'italic'
  },
  selectedPill: {
    backgroundColor: '#181C1F',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  selectedPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#CCFF00'
  },
  settingsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: '#181C1F'
  },
  cardSub: {
    fontSize: 12,
    color: '#667085',
    marginTop: 2,
    marginBottom: 12
  },
  intervalRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14
  },
  intervalBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#F2F4F7'
  },
  intervalBtnActive: {
    backgroundColor: '#1E2326'
  },
  intervalBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475467'
  },
  intervalBtnTextActive: {
    color: '#CCFF00'
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F4F7',
    marginVertical: 12
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#181C1F'
  },
  switchSub: {
    fontSize: 11,
    color: '#667085',
    marginTop: 2
  }
});
