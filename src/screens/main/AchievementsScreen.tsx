
import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../../hooks/useAuth';

import {
  getUserAchievements,
  Achievement,
} from '../../services/achievementService';

export default function AchievementsScreen() {
  const { user } = useAuth();

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAchievements = async () => {
    if (!user) {
      setAchievements([]);
      setLoading(false);
      return;
    }

    try {
      const data = await getUserAchievements(user.uid);
      setAchievements(data);
    } catch (error: any) {
      console.error('Achievement Load Error:', error);

      Alert.alert(
        'Load Error',
        error.message || 'Unable to load achievements.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadAchievements();
  }, [user?.uid]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAchievements();
  };

  const unlockedCount = achievements.filter(
    (item) => item.unlocked,
  ).length;

  const totalCount = achievements.length;

  return (
    <ImageBackground
      source={{
        uri: 'https://i.pinimg.com/736x/18/4f/44/184f4413af9b76cfdc7cb8848becd05c.jpg',
      }}
      style={styles.container}
      resizeMode="cover"
      imageStyle={styles.backgroundImage}
    >
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Achievements</Text>

          <Text style={styles.headerSubtitle}>
            Celebrate your wellness journey!
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#168C70"
            style={styles.loader}
          />
        ) : (
          <>
            {/* Achievement Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryEmoji}>🏆</Text>

              <Text style={styles.summaryTitle}>
                Your Achievements
              </Text>

              <Text style={styles.summaryCount}>
                {unlockedCount} / {totalCount}
              </Text>

              <Text style={styles.summaryDescription}>
                Badges Unlocked
              </Text>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: totalCount > 0
                        ? `${(unlockedCount / totalCount) * 100}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
            </View>

            {/* Refresh Button */}
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={handleRefresh}
              disabled={refreshing}
            >
              <Text style={styles.refreshText}>
                {refreshing ? 'Refreshing...' : '↻ Refresh Achievements'}
              </Text>
            </TouchableOpacity>

            {/* Badge List */}
            <Text style={styles.sectionTitle}>
              Your Badges
            </Text>

            {achievements.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.badgeCard,
                  !item.unlocked && styles.lockedCard,
                ]}
              >
                <View
                  style={[
                    styles.badgeEmojiContainer,
                    !item.unlocked && styles.lockedEmojiContainer,
                  ]}
                >
                  <Text style={styles.badgeEmoji}>
                    {item.unlocked ? item.emoji : '🔒'}
                  </Text>
                </View>

                <View style={styles.badgeInfo}>
                  <View style={styles.badgeTitleRow}>
                    <Text style={styles.badgeTitle}>
                      {item.title}
                    </Text>

                    <Text
                      style={[
                        styles.statusText,
                        item.unlocked
                          ? styles.unlockedText
                          : styles.lockedText,
                      ]}
                    >
                      {item.unlocked ? 'UNLOCKED' : 'LOCKED'}
                    </Text>
                  </View>

                  <Text style={styles.badgeDescription}>
                    {item.description}
                  </Text>

                  <Text style={styles.progressText}>
                    Progress: {item.currentProgress}/{item.target} days
                  </Text>

                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${item.progressPercentage}%`,
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.rewardText}>
                    {item.unlocked
                      ? item.reward
                      : `Keep going to unlock ${item.title}!`}
                  </Text>
                </View>
              </View>
            ))}

            {/* Footer */}
            <View style={styles.footerCard}>
              <Text style={styles.footerEmoji}>💚</Text>

              <Text style={styles.footerTitle}>
                Every Small Step Matters!
              </Text>

              <Text style={styles.footerDescription}>
                Keep tracking your daily wellness activities
                to unlock more achievements.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF3ED',
  },

  backgroundImage: {
    opacity: 0.85,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.88)',
    paddingTop: 55,
    paddingBottom: 30,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#D0E5D9',
    fontSize: 14,
    marginTop: 7,
  },

  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    marginHorizontal: 16,
    marginTop: 20,
    padding: 20,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    elevation: 3,
  },

  summaryEmoji: {
    fontSize: 40,
  },

  summaryTitle: {
    color: '#144B3B',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },

  summaryCount: {
    color: '#168C70',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },

  summaryDescription: {
    color: '#0c2218',
    fontSize: 13,
    marginTop: 2,
  },

  progressBackground: {
    height: 9,
    backgroundColor: '#DCE9E0',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 9,
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#168C70',
    borderRadius: 10,
  },

  refreshButton: {
    backgroundColor: '#168C70',
    marginHorizontal: 16,
    marginTop: 15,
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
  },

  refreshText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginHorizontal: 18,
    marginTop: 25,
    marginBottom: 14,
  },

  badgeCard: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    marginHorizontal: 16,
    marginBottom: 13,
    padding: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    elevation: 3,
  },

  lockedCard: {
    opacity: 0.78,
  },

  badgeEmojiContainer: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: '#E0F3E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  lockedEmojiContainer: {
    backgroundColor: '#E5E8E5',
  },

  badgeEmoji: {
    fontSize: 29,
  },

  badgeInfo: {
    flex: 1,
  },

  badgeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  badgeTitle: {
    color: '#0a241d',
    fontSize: 15,
    fontWeight: 'bold',
    flexShrink: 1,
  },

  statusText: {
    fontSize: 9,
    fontWeight: 'bold',
  },

  unlockedText: {
    color: '#042f25',
  },

  lockedText: {
    color: '#3b3f3c',
  },

  badgeDescription: {
    color: '#042315',
    fontSize: 11,
    marginTop: 6,
    lineHeight: 16,
  },

  progressText: {
    color: '#203f31',
    fontSize: 11,
    marginTop: 9,
  },

  rewardText: {
    color: '#05372b',
    fontSize: 10,
    marginTop: 7,
    fontWeight: '600',
  },

  footerCard: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },

  footerEmoji: {
    fontSize: 32,
  },

  footerTitle: {
    color: '#144B3B',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 8,
  },

  footerDescription: {
    color: '#315D49',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
  },

  loader: {
    marginTop: 50,
  },
});

