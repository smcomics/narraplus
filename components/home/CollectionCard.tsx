import { useTheme } from '@/providers/ThemeProvider';
import { Collection } from '@/types/content.type';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GlassCard } from '../ui/GlassCard';

const CollectionCard = ({ collection }: { collection: Collection }) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      onPress={() => router.push(`/(protected)/collection/${collection.id}`)}
      style={styles.collectionCard}
    >
      <GlassCard variant="subtle" style={styles.collectionGlass}>
        <View style={styles.collectionContent}>
          <Text style={[styles.collectionName, { color: theme.colors.text }]}>
            {collection?.name}
          </Text>
          <Text
            style={[
              styles.collectionCount,
              { color: theme.colors.textSecondary },
            ]}
          >
            {collection?.count} content
          </Text>
          <View style={styles.genreContainer}>
            {collection?.genre?.slice(0, 2)?.map((genre, index) => (
              <View
                key={index}
                style={[
                  styles.genreBadge,
                  { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Text
                  style={[styles.genreText, { color: theme.colors.primary }]}
                >
                  {genre}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

export default CollectionCard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
  },
  seeAll: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  horizontalScroll: {
    paddingHorizontal: 8,
  },
  featuredSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  featuredCard: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 300,
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  featuredContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  featuredTitle: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  featuredAuthor: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 8,
  },
  featuredPreview: {
    fontSize: 14,
    fontFamily: 'Fredoka_300Light',
    lineHeight: 20,
  },
  comicCard: {
    marginHorizontal: 8,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  comicImage: {
    borderRadius: 12,
  },
  comicGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  comicInfo: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
  },
  comicTitle: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 2,
  },
  comicAuthor: {
    fontSize: 10,
    fontFamily: 'Fredoka_300Light',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 4,
    borderRadius: 8,
  },
  collectionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  collectionCard: {
    width: '48%',
    marginBottom: 16,
  },
  collectionGlass: {
    padding: 16,
    height: 120,
  },
  collectionContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  collectionName: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  collectionCount: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 8,
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  genreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  genreText: {
    fontSize: 10,
    fontFamily: 'Fredoka_500Medium',
  },
});
