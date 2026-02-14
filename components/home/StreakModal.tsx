import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useStreakManager } from '@/hooks/useStreakManager';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

export default function StreakModal() {
  const {
    streak,
    loading,
    showStreakModal,
    canClaim,
    claimStreakReward,
    closeStreakModal,
    calculateReward,
  } = useStreakManager();

  const { theme } = useTheme();

  if (loading) return null;

  const currentDay = streak?.currentDay ?? 0;
  const reward = calculateReward(currentDay);
  const isSpecialDay = currentDay % 10 === 0;

  // Calculate progress for visualization (shows progress to next 10th day)
  const progressToNextMilestone = currentDay % 10;
  const nextMilestoneDay = Math.floor(currentDay / 10) * 10 + 10;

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
              {isSpecialDay ? '🎉 Double Reward Day! 🎉' : 'Streak Bonus!'}
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              {isSpecialDay
                ? `Day ${currentDay} special bonus!`
                : "You're on a roll! 🔥"}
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
            <Ionicons
              name={isSpecialDay ? 'star' : 'star-outline'}
              size={20}
              color={
                isSpecialDay ? theme.colors.warning : theme.colors.textSecondary
              }
            />
            <Text style={[styles.rewardText, { color: theme.colors.text }]}>
              {isSpecialDay
                ? `Double reward! Claim ${reward} Narra Coins!`
                : `Claim your daily ${reward} Narra Coins reward!`}
            </Text>
            {isSpecialDay && (
              <View
                style={[
                  styles.specialBadge,
                  { backgroundColor: theme.colors.warning },
                ]}
              >
                <Text style={styles.specialBadgeText}>2x</Text>
              </View>
            )}
          </View>

          {/* Day Info */}
          <View style={styles.dayInfo}>
            <Text
              style={[
                styles.dayInfoText,
                { color: theme.colors.textSecondary },
              ]}
            >
              {isSpecialDay
                ? `🎯 You've reached day ${currentDay}! Every 10th day gives double reward!`
                : `📅 Keep going! Day ${nextMilestoneDay} will give you 10 coins!`}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {canClaim ? (
              <>
                <Button
                  title={`Claim ${reward} Coins`}
                  onPress={claimStreakReward}
                  variant={isSpecialDay ? 'primary' : 'primary'}
                  size="small"
                  icon={isSpecialDay ? 'star' : 'star-outline'}
                />
                <Button
                  title="Maybe later"
                  onPress={closeStreakModal}
                  variant="text"
                  size="small"
                  // style={{
                  //   marginVertical: 20,
                  // }}
                />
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
                    backgroundColor: isSpecialDay
                      ? theme.colors.warning
                      : theme.colors.primary,
                    width: `${Math.min(
                      (progressToNextMilestone / 10) * 100,
                      100
                    )}%`,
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
              {progressToNextMilestone}/10 days until next 2x reward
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
  specialBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 'auto',
  },
  specialBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  dayInfo: {
    padding: DarkTheme.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: DarkTheme.borderRadius.md,
    width: '100%',
  },
  dayInfoText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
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
