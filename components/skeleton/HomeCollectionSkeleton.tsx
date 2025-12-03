import { useTheme } from '@/providers/ThemeProvider';
import { StyleSheet, View } from 'react-native';

const HomeCollectionSkeleton = () => {
  const { theme } = useTheme();

  return (
    <View style={styles.collectionCard}>
      <View style={styles.collectionCardInner}>
        <View
          style={[
            styles.skeletonImageContainer,
            { backgroundColor: theme.colors.surface },
          ]}
        />

        <View style={styles.collectionContent}>
          <View
            style={[
              styles.skeletonCollectionTitle,
              { backgroundColor: theme.colors.surface },
            ]}
          />

          <View
            style={[
              styles.skeletonCollectionAuthor,
              { backgroundColor: theme.colors.surface },
            ]}
          />

          <View style={styles.collectionMeta}>
            <View
              style={[
                styles.skeletonStat,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonStat,
                { backgroundColor: theme.colors.surface },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  collectionCard: {
    width: 280,
    marginRight: 16,
  },
  collectionCardInner: {
    flexDirection: 'row',
    padding: 16,
    height: 120,
    borderRadius: 12,
    backgroundColor: 'rgba(30, 30, 30, 0.3)',
  },
  skeletonImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginRight: 16,
  },
  collectionContent: {
    flex: 1,
    justifyContent: 'center',
  },
  skeletonCollectionTitle: {
    height: 18,
    width: '70%',
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonCollectionAuthor: {
    height: 12,
    width: '50%',
    borderRadius: 3,
    marginBottom: 12,
  },
  collectionMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  skeletonStat: {
    height: 11,
    width: 60,
    borderRadius: 3,
  },
});

export default HomeCollectionSkeleton;
