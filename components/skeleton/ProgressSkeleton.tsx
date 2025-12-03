import { useTheme } from '@/providers/ThemeProvider';
import { StyleSheet, View } from 'react-native';

const ProgressSkeleton = () => {
  const { theme } = useTheme();

  return (
    <View style={styles.progressCard}>
      <View style={styles.progressCardInner}>
        <View
          style={[
            styles.skeletonImage,
            { backgroundColor: theme.colors.surface },
          ]}
        />

        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.skeletonProgressBar,
              { backgroundColor: theme.colors.surface },
            ]}
          />
          <View
            style={[
              styles.skeletonProgressText,
              { backgroundColor: theme.colors.surface },
            ]}
          />
        </View>

        <View style={styles.progressCardContent}>
          <View
            style={[
              styles.skeletonTitle,
              { backgroundColor: theme.colors.surface },
            ]}
          />

          <View
            style={[
              styles.skeletonButton,
              { backgroundColor: theme.colors.surface },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  progressCard: {
    width: 200,
    marginRight: 12,
  },
  progressCardInner: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(30, 30, 30, 0.3)',
  },
  skeletonImage: {
    width: '100%',
    height: 120,
  },
  progressBarContainer: {
    padding: 12,
    paddingBottom: 8,
  },
  skeletonProgressBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  skeletonProgressText: {
    height: 10,
    width: '60%',
    borderRadius: 3,
  },
  progressCardContent: {
    padding: 12,
    paddingTop: 0,
  },
  skeletonTitle: {
    height: 14,
    width: '80%',
    borderRadius: 4,
    marginBottom: 12,
  },
  skeletonButton: {
    height: 28,
    borderRadius: 16,
  },
});

export default ProgressSkeleton;
