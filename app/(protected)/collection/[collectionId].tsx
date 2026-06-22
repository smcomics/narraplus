import ContentCard from '@/components/cards/ContentCard';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import CollectionsSkeleton from '@/components/skeleton/CollectionSkeleton';
import Back from '@/components/ui/Back';
import { GlassCard } from '@/components/ui/GlassCard';
import { contentImageHeight } from '@/constant/ui';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Collection, Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

const CollectionsScreen = () => {
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const collectionId = params.collectionId as string;
  const { fetchContentsByCollection, fetchCollectionById } = useContent();
  const [contents, setContents] = useState<Content[]>([]);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [contentsData, collectionData] = await Promise.all([
        fetchContentsByCollection(collectionId),
        fetchCollectionById(collectionId),
      ]);
      setContents(contentsData);
      setCollection(collectionData);
    } catch (error) {
      console.error('Error fetching collection data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [collectionId, fetchCollectionById, fetchContentsByCollection]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  if (loading) {
    return <CollectionsSkeleton />;
  }

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <Back title={collection?.name} subtitle={`${collection?.count} issues`} />
      <FlatList
        data={contents}
        renderItem={({ item }) => <ContentCard content={item} />}
        keyExtractor={(item) => item.id!}
        numColumns={2}
        columnWrapperStyle={styles.contentsGrid}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListHeaderComponent={
          <GlassCard variant="elevated" style={styles.collectionInfoCard}>
            <View style={styles.collectionMeta}>
              <View style={styles.metaItem}>
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  by {collection?.author}
                </Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons
                  name="grid-outline"
                  size={16}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {collection?.genre?.join(', ')}
                </Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons
                  name="library-outline"
                  size={16}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    styles.metaText,
                    { color: theme.colors.textSecondary },
                    styles.collectionDescription,
                  ]}
                >
                  {collection?.count} issues in this collection
                </Text>
              </View>
            </View>
          </GlassCard>
        }
        showsVerticalScrollIndicator={false}
      />
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 16,
    paddingTop: DarkTheme.padding.paddingTop,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerContent: {
    flex: 1,
  },
  collectionTitle: {
    fontSize: 24,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  contentsCount: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  scrollContent: {
    paddingBottom: 100,
    gap: DarkTheme.gap,
  },
  collectionInfoCard: {
    padding: DarkTheme.padding.glass,
  },
  collectionMeta: {
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  collectionDescription: {
    fontFamily: 'Fredoka_300Light',
    fontSize: 13,
  },
  contentsGrid: {
    gap: 16,
    marginBottom: 16,
  },
  contentCard: {
    width: '48%',
  },
  contentCardInner: {
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: contentImageHeight,
    overflow: 'hidden',
    marginBottom: 6,
  },
  contentImage: {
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
  premiumText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontFamily: 'Fredoka_600SemiBold',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Fredoka_600SemiBold',
  },
  contentInfo: {
    paddingHorizontal: 8,
    paddingBottom: 2,
  },
  contentTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 4,
    lineHeight: 16,
  },
  contentAuthor: {
    fontSize: 11,
    fontFamily: 'Fredoka_300Light',
    marginBottom: 8,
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
  ratingText: {
    fontSize: 11,
    fontFamily: 'Fredoka_400Regular',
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
  genreText: {
    fontSize: 9,
    fontFamily: 'Fredoka_500Medium',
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
  statText: {
    fontSize: 10,
    fontFamily: 'Fredoka_400Regular',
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
  skeletonContentsCount: {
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
  skeletonContentImage: {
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
  skeletonContentTitle: {
    height: 16,
    width: '80%',
    borderRadius: 4,
    marginBottom: 6,
  },
  skeletonContentAuthor: {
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

export default CollectionsScreen;
