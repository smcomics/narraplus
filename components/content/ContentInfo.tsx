import { styles } from '@/app/(protected)/content/[contentId]';
import UserInProgress from '@/components/content/UserInProgress';
import BookmarkButton from '@/components/ui/BookmarkButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCategory } from '@/providers/CategoryProvider';
import { Content, ContentProgress } from '@/types/content.type';
import { renderStars } from '@/utils/jsxHelper';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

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
              {content?.rating} ({content?.reviews?.toLocaleString()} reviews)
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
