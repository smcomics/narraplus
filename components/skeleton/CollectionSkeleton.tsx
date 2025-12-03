import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { BackgroundWrapper } from '../layout/BackgroundWrapper';
import { GlassCard } from '../ui/GlassCard';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;
const ASPECT_RATIO = 3 / 4;

const CollectionsSkeleton = () => {
  const { theme } = useTheme();

  return (
    <BackgroundWrapper variant="withCircles">
      <View style={styles.container}>
        {/* Header Skeleton */}
        <View style={styles.header}>
          <View
            style={[
              styles.skeletonBackButton,
              { backgroundColor: theme.colors.surface },
            ]}
          />

          <View style={styles.headerContent}>
            <View
              style={[
                styles.skeletonCollectionTitle,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonComicsCount,
                { backgroundColor: theme.colors.surface },
              ]}
            />
          </View>
        </View>

        {/* Content Skeleton */}
        <FlatList
          data={[1, 2, 3, 4, 5, 6]}
          numColumns={2}
          columnWrapperStyle={styles.comicsGrid}
          contentContainerStyle={styles.scrollContent}
          renderItem={() => (
            <View style={styles.comicCard}>
              <GlassCard variant="subtle" style={styles.comicCardInner}>
                <View style={styles.imageContainer}>
                  <View
                    style={[
                      styles.skeletonComicImage,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonBadge,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                </View>

                <View style={styles.comicInfo}>
                  <View
                    style={[
                      styles.skeletonComicTitle,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />

                  <View
                    style={[
                      styles.skeletonComicAuthor,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />

                  <View
                    style={[
                      styles.skeletonRating,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />

                  <View style={styles.statsContainer}>
                    {[1, 2].map((stat) => (
                      <View
                        key={stat}
                        style={[
                          styles.skeletonStat,
                          { backgroundColor: theme.colors.surface },
                        ]}
                      />
                    ))}
                  </View>
                </View>
              </GlassCard>
            </View>
          )}
          ListHeaderComponent={
            <GlassCard variant="elevated" style={styles.collectionInfoCard}>
              <View style={styles.collectionMeta}>
                {[1, 2, 3].map((item) => (
                  <View key={item} style={styles.metaItem}>
                    <View
                      style={[
                        styles.skeletonIcon,
                        { backgroundColor: theme.colors.surface },
                      ]}
                    />
                    <View
                      style={[
                        styles.skeletonMetaText,
                        { backgroundColor: theme.colors.surface },
                      ]}
                    />
                  </View>
                ))}
              </View>
            </GlassCard>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </BackgroundWrapper>
  );
};

export default CollectionsSkeleton;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: DarkTheme.padding.paddingTop,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  collectionInfoCard: {
    padding: 16,
    marginBottom: 24,
  },
  collectionMeta: {
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  comicsGrid: {
    gap: 16,
    marginBottom: 16,
  },
  comicCard: {
    width: '48%',
  },
  comicCardInner: {
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH / ASPECT_RATIO,
    overflow: 'hidden',
    marginBottom: 12,
  },
  comicImage: {
    width: '100%',
    height: '100%',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 2,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  comicInfo: {
    paddingHorizontal: 8,
    paddingBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 1,
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 8,
  },
  genreBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  // Skeleton styles
  skeletonBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  skeletonCollectionTitle: {
    height: 28,
    width: '70%',
    borderRadius: 8,
    marginBottom: 8,
  },
  skeletonComicsCount: {
    height: 16,
    width: '40%',
    borderRadius: 6,
  },
  skeletonIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  skeletonMetaText: {
    height: 14,
    width: 120,
    borderRadius: 4,
  },
  skeletonComicImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  skeletonBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 18,
    borderRadius: 10,
  },
  skeletonComicTitle: {
    height: 16,
    width: '80%',
    borderRadius: 4,
    marginBottom: 6,
  },
  skeletonComicAuthor: {
    height: 12,
    width: '60%',
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonRating: {
    height: 12,
    width: 60,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonStat: {
    height: 10,
    width: 30,
    borderRadius: 3,
  },
});
