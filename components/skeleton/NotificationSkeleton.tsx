import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface NotificationSkeletonProps {
  count?: number;
}

export const NotificationSkeleton: React.FC<NotificationSkeletonProps> = ({
  count = 3,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <GlassCard key={index} variant="subtle" style={styles.skeletonCard}>
          <View style={styles.skeletonContent}>
            <View
              style={[
                styles.skeletonIcon,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
            />
            <View style={styles.skeletonText}>
              <View
                style={[
                  styles.skeletonTitle,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              />
              <View
                style={[
                  styles.skeletonMessage,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              />
            </View>
          </View>
        </GlassCard>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  skeletonCard: {
    padding: 16,
  },
  skeletonContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  skeletonIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  skeletonText: {
    flex: 1,
    gap: 8,
  },
  skeletonTitle: {
    height: 16,
    borderRadius: 4,
    width: '70%',
  },
  skeletonMessage: {
    height: 14,
    borderRadius: 4,
    width: '90%',
  },
});
