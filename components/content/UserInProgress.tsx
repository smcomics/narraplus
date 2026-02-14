import { styles } from '@/app/(protected)/content/[contentId]';
import { GlassCard } from '@/components/ui/GlassCard';
import { ContentProgress } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';

const UserInProgress = ({
  progress,
  theme,
}: {
  progress: ContentProgress;
  theme: any;
}) => {
  const formatLastRead = (timestamp: any) => {
    if (!timestamp || !progress) return 'Never read';

    const date = timestamp.toDate();
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const progressPosition = progress?.position || 0;
  const progressLength = progress?.length || 0;
  const progressCompletion = progress?.completions || 0;
  const isReadingType = progress?.mode === 'reading';

  return (
    <GlassCard variant="elevated" style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Ionicons name="time" size={20} color={theme.colors.primary} />
        <Text style={[styles.progressTitle, { color: theme.colors.text }]}>
          Your Reading Progress
        </Text>
      </View>

      <View style={styles.progressStats}>
        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {progressCompletion}
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Times Completed
          </Text>
        </View>

        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {progressPosition.toFixed(0)}
            {isReadingType ? 'p' : 's'} / {progressLength.toFixed(0)}
            {isReadingType ? 'p' : 's'}
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Current Page
          </Text>
        </View>

        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {Math.round((progressPosition / progressLength) * 100)}%
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Progress
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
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
                width: `${(progressPosition / progressLength) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.progressFooter}>
        <Ionicons
          name={progress?.status === 'completed' ? 'checkmark-circle' : 'book'}
          size={16}
          color={
            progress?.status === 'completed'
              ? theme.colors.success
              : theme.colors.warning
          }
        />
        <Text
          style={[
            styles.progressStatus,
            {
              color:
                progress.status === 'completed'
                  ? theme.colors.success
                  : theme.colors.warning,
            },
          ]}
        >
          {progress?.status === 'completed' ? 'Completed' : 'In Progress'}
        </Text>
        <Text style={[styles.lastRead, { color: theme.colors.textTertiary }]}>
          • Last read {formatLastRead(progress?.lastRead)}
        </Text>
      </View>
    </GlassCard>
  );
};

export default UserInProgress;
