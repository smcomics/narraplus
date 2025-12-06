import AdGate from '@/components/AdGate';
import CollapsingHeader from '@/components/content/CollapsingHeader';
import GetSmCoinButton from '@/components/GetSmCoinButton';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import ContentDetailSkeleton from '@/components/skeleton/ContentDetailSkeleton';
import BookmarkButton from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCategory } from '@/providers/CategoryProvider';
import { useContent } from '@/providers/ContentProvider';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { Content, ContentProgress } from '@/types/content.type';
import { renderStars } from '@/utils/jsxHelper';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HEADER_MAX_HEIGHT = 300;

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
            {progressPosition}/{progressLength}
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
              style={[styles.metaText, { color: theme.colors.textSecondary }]}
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

const ContentDetailScreen = () => {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const router = useRouter();
  const { theme } = useTheme();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const { fetchContentById, inProgress } = useContent();
  const { showToast } = useToast();
  const [showAdGate, setShowAdGate] = useState(false);
  const { isReadingType } = useCategory();
  const { isPremium } = useProfile();

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        const data = await fetchContentById(contentId);
        if (data) {
          setContent(data);
        } else {
          showToast('Content not found', 'error');
          router.back();
        }
      } catch (error) {
        console.error('Error fetching content:', error);
        showToast('Failed to load content', 'error');
        router.back();
      } finally {
        setLoading(false);
      }
    };

    if (contentId) {
      fetchContent();
    }
  }, [contentId]);

  const handleStart = () => {
    if (content) {
      // If user has premium access, allow reading
      if (isPremium) {
        proceed();
        return;
      }

      // If content is free and user is free, show ad gate
      if (content.package === 'free' && !isPremium) {
        setShowAdGate(true);
        return;
      }

      // For premium content without premium access, use existing logic
      if (content.package === 'premium' && !isPremium) {
        return;
      }

      proceed();
    }
  };

  const handleShare = async () => {
    if (!content) return;

    try {
      await Share.share({
        message: `Check out "${content?.title}" by ${content?.author} on our content app!`,
        url: content?.thumbnail,
        title: content?.title,
      });
    } catch (error) {
      console.error('Error sharing content:', error);
    }
  };

  const proceed = () => {
    if (content) {
      if (content.mode === 'reading') {
        router.push(`/reader/${content.id}`);
      } else {
        router.push({
          pathname: `/media-player/${content.id}` as any,
          params: content as any,
        });
      }
    }
  };

  const handleAdComplete = () => {
    setShowAdGate(false);
    proceed();
  };

  const handleSkipWithCoin = () => {
    setShowAdGate(false);
    proceed();
  };

  if (loading) {
    return <ContentDetailSkeleton />;
  }

  if (!content) {
    return null;
  }

  const contentInUserProgress = inProgress?.find((e) => e.id === contentId);

  return (
    <BackgroundWrapper variant="withCircles">
      <StatusBar hidden={true} />
      <CollapsingHeader
        content={content}
        scrollY={scrollY}
        onBack={() => router.back()}
      />
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: HEADER_MAX_HEIGHT },
        ]}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <ContentInfo
          content={content}
          theme={theme}
          onShare={handleShare}
          userProgress={contentInUserProgress}
        />
      </Animated.ScrollView>

      <View
        style={[
          styles.readButtonContainer,
          {
            backgroundColor: theme.colors.surfaceVariant + 'CC',
            flexDirection:
              content.package === 'premium' && !isPremium ? 'row' : 'column',
            justifyContent: 'center',
            alignItems:
              content.package === 'premium' && !isPremium
                ? 'center'
                : 'stretch',
            gap: 14,
          },
        ]}
      >
        <Button
          onPress={handleStart}
          size="small"
          title={
            content.package === 'premium' && !isPremium
              ? 'Subscribe To View'
              : contentInUserProgress
              ? 'Continue'
              : 'Start'
          }
          icon={
            content.package === 'premium' && !isPremium ? 'lock-closed' : 'book'
          }
          variant={contentInUserProgress ? 'secondary' : 'primary'}
          disabled={content.package === 'premium' && !isPremium}
        />
        {content.package === 'premium' && !isPremium && <GetSmCoinButton />}
      </View>
      <AdGate
        visible={showAdGate}
        onAdComplete={handleAdComplete}
        onSkipWithCoin={handleSkipWithCoin}
        onClose={() => setShowAdGate(false)}
      />
    </BackgroundWrapper>
  );
};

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

export default ContentDetailScreen;
