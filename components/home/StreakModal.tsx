import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useStreakManager } from '@/hooks/useStreakManager';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function StreakModal() {
  const {
    streak,
    loading,
    showStreakModal,
    canClaim,
    claimStreakReward,
    closeStreakModal,
  } = useStreakManager();

  const { theme } = useTheme();

  if (loading) return null;

  const currentDay = streak?.currentDay ?? 0;

  return (
    <Modal
      visible={showStreakModal}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <GlassCard variant="elevated" style={styles.modalContent}>
          {/* Header with Fire Icon */}
          <View style={styles.header}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
            >
              <Ionicons name="flame" size={32} color={theme.colors.primary} />
            </View>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Streak Bonus!
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              You're on a roll! 🔥
            </Text>
          </View>

          {/* Streak Info */}
          <View style={styles.streakInfo}>
            <Text
              style={[styles.streakNumber, { color: theme.colors.primary }]}
            >
              {currentDay}
            </Text>
            <Text style={[styles.streakLabel, { color: theme.colors.text }]}>
              {currentDay === 1 ? 'Day' : 'Days'} in a row
            </Text>
          </View>

          {/* Reward Info */}
          <View style={styles.rewardSection}>
            <Ionicons name="star" size={20} color={theme.colors.warning} />
            <Text style={[styles.rewardText, { color: theme.colors.text }]}>
              Claim your daily 5 SM Coins reward!
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {canClaim ? (
              <>
                <Button
                  title="Claim 5 Coins"
                  onPress={claimStreakReward}
                  variant="primary"
                  size="small"
                  icon="star"
                />
                <TouchableOpacity
                  onPress={closeStreakModal}
                  style={styles.laterButton}
                >
                  <Text
                    style={[
                      styles.laterText,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Maybe later
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <Button
                title="Keep Going!"
                onPress={closeStreakModal}
                variant="secondary"
                size="small"
                icon="flame"
              />
            )}
          </View>

          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.colors.primary,
                    width: `${Math.min((currentDay / 10) * 100, 100)}%`,
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.progressText,
                { color: theme.colors.textTertiary },
              ]}
            >
              {currentDay}/10 days this week
            </Text>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: DarkTheme.padding.appPadding,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: DarkTheme.padding.glass,
    alignItems: 'center',
    gap: DarkTheme.gap,
    backgroundColor: DarkTheme.colors.surfaceVariant,
  },
  header: {
    alignItems: 'center',
    gap: DarkTheme.spacing.sm,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: DarkTheme.spacing.sm,
  },
  title: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
  },
  streakInfo: {
    alignItems: 'center',
    gap: DarkTheme.spacing.xs,
  },
  streakNumber: {
    fontSize: 48,
    fontFamily: DarkTheme.typography.fonts.bold,
    lineHeight: 52,
  },
  streakLabel: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  rewardSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DarkTheme.spacing.sm,
    padding: DarkTheme.spacing.md,
    borderRadius: DarkTheme.borderRadius.lg,
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
  },
  rewardText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    gap: DarkTheme.spacing.sm,
  },
  laterButton: {
    paddingVertical: DarkTheme.spacing.sm,
    alignItems: 'center',
  },
  laterText: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  progressContainer: {
    width: '100%',
    gap: DarkTheme.spacing.xs,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
  },
});
