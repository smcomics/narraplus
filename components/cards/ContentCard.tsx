import { contentImageHeight } from '@/constant/ui';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Content } from '@/types/content.type';
import { renderStars } from '@/utils/jsxHelper';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GlassCard } from '../ui/GlassCard';

const ContentCard = ({
  content,
  gridType = 'column',
  size = 'medium',
}: {
  content: Content;
  gridType?: 'row' | 'column';
  size?: 'small' | 'medium' | 'large';
}) => {
  const { theme } = useTheme();
  const cardSize = size === 'large' ? 180 : size === 'medium' ? 160 : 120;

  return (
    <TouchableOpacity
      style={[styles.contentCard, gridType === 'row' && { width: cardSize }]}
      onPress={() => router.push(`/(protected)/content/${content.id}`)}
      activeOpacity={0.8}
    >
      <GlassCard variant="subtle" style={styles.contentCardInner}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                content.thumbnail ||
                'https://via.placeholder.com/300x450?text=No+Image',
            }}
            style={styles.contentImage}
            resizeMode="cover"
          />

          {/* Premium Badge */}
          {content?.package === 'premium' &&
            !isIOSSubscriptionPurchaseDisabled && (
            <View
              style={[
                styles.premiumBadge,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Ionicons name="diamond" size={10} color="#FFFFFF" />
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          )}

          <View
            style={[styles.badge, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={[styles.badgeText, { color: theme.colors.fillText }]}>
              #{content?.collectionNum}
            </Text>
          </View>
        </View>

        <View style={styles.contentInfo}>
          <Text
            style={[styles.contentTitle, { color: theme.colors.text }]}
            numberOfLines={1}
          >
            {content?.title}
          </Text>

          <Text
            style={[
              styles.contentAuthor,
              { color: theme.colors.textSecondary },
            ]}
            numberOfLines={1}
          >
            by {content.author}
          </Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <View style={styles.starsContainer}>
              {renderStars(content.rating || 0)}
            </View>
            <Text
              style={[styles.ratingText, { color: theme.colors.textSecondary }]}
            >
              ({content.reviews || 0})
            </Text>
          </View>

          {/* Genre Tags */}
          <View style={styles.genreContainer}>
            {content.genre?.slice(0, 2).map((genre, index) => (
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

export default ContentCard;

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
  metacontent: {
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
    color: DarkTheme.colors.fillText,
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
