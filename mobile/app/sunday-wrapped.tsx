import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HussStore } from '../src/storage/storageEngine.ts';

export default function SundayWrappedScreen() {
  const router = useRouter();
  const store = HussStore.getInstance();
  const user = store.getUser();

  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 'vol',
      badge: 'VOLUME CRUSHED',
      title: '24,850 KG',
      subtitle: 'Total Gym Tonnage Moved',
      desc: 'That is equivalent to moving 16 mid-size cars across 4 brutal gym sessions this week.',
      icon: 'fitness-center',
      accentColor: '#CCFF00',
      bgColor: '#181C1F'
    },
    {
      id: 'hydr',
      badge: 'FLUID DISCIPLINE',
      title: '18.6 LITERS',
      subtitle: 'Dynamic Hydration Achieved',
      desc: 'You met your dynamic target 6 out of 7 days, replacing 3.8L of workout sweat loss.',
      icon: 'water-drop',
      accentColor: '#181C1F',
      bgColor: '#9CD8EE'
    },
    {
      id: 'prs',
      badge: 'STRENGTH MILESTONE',
      title: 'NEW BENCH PR!',
      subtitle: '102.5 KG Incline Bench',
      desc: 'Epley calculated 1RM jumped by +5.0 kg. You are officially in the top 5% of natural lifters.',
      icon: 'emoji-events',
      accentColor: '#181C1F',
      bgColor: '#CCFF00'
    },
    {
      id: 'streak',
      badge: 'UNBREAKABLE',
      title: `${user.streakDays} DAYS`,
      subtitle: 'Active Huss Streak',
      desc: 'Protected by smart Rest Day shields. Consistency is your superpower.',
      icon: 'local-fire-department',
      accentColor: '#CCFF00',
      bgColor: '#121619'
    }
  ];

  const current = slides[currentSlide];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      router.back();
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🔥 My HUSS Sunday Wrapped:\n• 24,850 kg lifted\n• 18.6L water consumed\n• New Bench PR: 102.5 kg\n• ${user.streakDays}-Day Streak!\nHuss Huss Huss!`
      });
    } catch (e) {
      Alert.alert('Share', 'Wrapped copied to clipboard!');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: current.bgColor }]} edges={['top', 'bottom']}>
      {/* Top Story Progress Bars */}
      <View style={styles.topProgressRow}>
        {slides.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.storyProgressBar,
              idx <= currentSlide ? styles.storyProgressActive : styles.storyProgressInactive
            ]}
          />
        ))}
      </View>

      {/* Header Close & Share */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Text style={[styles.brandText, { color: current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#181C1F' : '#FFFFFF' }]}>
            HUSS WRAPPED
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={handleShare}>
            <MaterialIcons name="share" size={20} color={current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#181C1F' : '#FFFFFF'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#181C1F' : '#FFFFFF'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Slide Card Body */}
      <View style={styles.contentBody}>
        <View style={[styles.badgePill, { backgroundColor: current.accentColor }]}>
          <Text style={[styles.badgeText, { color: current.accentColor === '#CCFF00' ? '#181C1F' : '#FFFFFF' }]}>
            {current.badge}
          </Text>
        </View>

        <View style={styles.iconCircle}>
          <MaterialIcons name={current.icon as any} size={48} color={current.accentColor} />
        </View>

        <Text style={[styles.mainTitle, { color: current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#181C1F' : '#FFFFFF' }]}>
          {current.title}
        </Text>

        <Text style={[styles.subTitle, { color: current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#344054' : '#98A2B3' }]}>
          {current.subtitle}
        </Text>

        <Text style={[styles.descText, { color: current.bgColor === '#9CD8EE' || current.bgColor === '#CCFF00' ? '#181C1F' : '#D0D5DD' }]}>
          {current.desc}
        </Text>
      </View>

      {/* Bottom CTA Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextBtnText}>
            {currentSlide < slides.length - 1 ? 'NEXT HIGHLIGHT ➔' : 'LOCK IN & CLOSE 🔥'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  topProgressRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 20,
    paddingTop: 10
  },
  storyProgressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2
  },
  storyProgressActive: {
    backgroundColor: '#FFFFFF'
  },
  storyProgressInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  brandText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12
  },
  headerIconBtn: {
    padding: 6
  },
  contentBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30
  },
  badgePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 24
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24
  },
  mainTitle: {
    fontSize: 42,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: 6
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 18
  },
  descText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    fontWeight: '500'
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20
  },
  nextBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3
  },
  nextBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#181C1F',
    letterSpacing: 0.5
  }
});
