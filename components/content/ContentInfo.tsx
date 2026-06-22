import UserInProgress from '@/components/content/UserInProgress';
import BookmarkButton from '@/components/ui/BookmarkButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCategory } from '@/providers/CategoryProvider';
import { DarkTheme } from '@/theme/theme';
import { Content, ContentProgress } from '@/types/content.type';
import { renderStars } from '@/utils/jsxHelper';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ContentInfo = ({
  content,
  theme,
  onShare,
  userProgress,
}: {
  content: Content;
  theme: any;
  onShare: () => void;
  userProgress?: ContentProgress;
}) => {
  const { isReadingType } = useCategory();
  const router = useRouter();

  return (
    <View style={styles.content}>
      {userProgress && <UserInProgress progress={userProgress} theme={theme} />}

      <GlassCard variant="elevated" style={styles.infoCard}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            {content?.title}
          </Text>
          <Text style={[styles.tagline, { color: theme.colors.primary }]}>
            {content?.tagLine}
          </Text>
        </View>

        <View style={styles.metaSection}>
          <View style={styles.metaItem}>
            <Ionicons
              name="person-outline"
              size={16}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[
                styles.metaText,
                { color: theme.colors.textSecondary, width: 100 },
              ]}
              numberOfLines={1}
            >
              by {content?.author}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons
              name="book-outline"
              size={16}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.metaText, { color: theme.colors.textSecondary }]}
            >
              {content?.length} {isReadingType ? 'pages' : 'minutes'}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons
              name="eye-outline"
              size={16}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[styles.metaText, { color: theme.colors.textSecondary }]}
            >
              {content?.totalViews?.toLocaleString()} views
            </Text>
          </View>
        </View>

        <View style={styles.ratingSection}>
          <TouchableOpacity
            style={styles.ratingContainer}
            onPress={() =>
              router.push({
                pathname: '/(protected)/reviews',
                params: {
                  contentId: content?.id,
                  contentTitle: content?.title,
                  totalReviews: content?.reviews,
                },
              })
            }
          >
            <View style={styles.stars}>
              {renderStars(content.rating || 0, 16)}
            </View>
            <Text style={[styles.ratingText, { color: theme.colors.text }]}>
              {content?.rating.toFixed(1)} ({content?.reviews?.toLocaleString()}{' '}
              reviews)
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              style={[
                styles.shareButton,
                { backgroundColor: theme.colors.surface },
              ]}
              onPress={onShare}
            >
              <Ionicons
                name="share-social-outline"
                size={20}
                color={theme.colors.text}
              />
            </TouchableOpacity>
            <BookmarkButton content={content} />
          </View>
        </View>
      </GlassCard>

      {/* Genre Tags */}
      <View style={styles.genreSection}>
        {content?.genre?.map((genre, index) => (
          <View
            key={index}
            style={[
              styles.genreTag,
              { backgroundColor: theme.colors.primary + '20' },
            ]}
          >
            <Text style={[styles.genreText, { color: theme.colors.primary }]}>
              {genre}
            </Text>
          </View>
        ))}
      </View>

      {/* Synopsis */}
      <GlassCard variant="subtle" style={styles.synopsisCard}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Synopsis
        </Text>
        <Text style={[styles.synopsis, { color: theme.colors.textSecondary }]}>
          {content?.synopsis}
        </Text>
      </GlassCard>

      {/* Stats */}
      <GlassCard variant="default" style={styles.statsCard}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Ionicons
              name="stats-chart"
              size={24}
              color={theme.colors.primary}
            />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {content?.totalViews?.toLocaleString()}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Total Reads
            </Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons
              name="checkmark-done"
              size={24}
              color={theme.colors.primary}
            />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {content?.totalCompletions?.toLocaleString()}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Completions
            </Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons name="star" size={24} color={theme.colors.primary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {content?.rating}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Rating
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Collection Info */}
      <GlassCard variant="default" style={styles.collectionCard}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          From the {content?.collection} Series
        </Text>
        <Text
          style={[styles.collectionText, { color: theme.colors.textSecondary }]}
        >
          Issue #{content?.collectionNum} of this exciting series
        </Text>

        <TouchableOpacity
          style={[
            styles.collectionButton,
            { backgroundColor: theme.colors.primary + '20' },
          ]}
          onPress={() =>
            router.push(`/(protected)/collection/${content?.collectionId}`)
          }
        >
          <Text
            style={[
              styles.collectionButtonText,
              { color: theme.colors.primary },
            ]}
          >
            View All Issues
          </Text>
          <Ionicons
            name="arrow-forward"
            size={16}
            color={theme.colors.primary}
          />
        </TouchableOpacity>
      </GlassCard>
    </View>
  );
};

export default ContentInfo;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {},
  content: {
    gap: DarkTheme.gap,
  },
  progressCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTitle: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStat: {
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  progressBarContainer: {},
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressStatus: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  lastRead: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  infoCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  title: {
    fontSize: 24,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  metaSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  ratingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  genreText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.medium,
    textTransform: 'capitalize',
  },
  synopsisCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  synopsis: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.regular,
    lineHeight: 20,
  },
  statsCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginTop: 4,
  },
  collectionCard: {
    padding: DarkTheme.padding.glass,
  },
  collectionText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: DarkTheme.gap,
    lineHeight: 20,
  },
  collectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  collectionButtonText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  readButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    zIndex: 10,
  },
  noAccessStyle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
});
