import AdGate from '@/components/AdGate';
import CollapsingHeader from '@/components/content/CollapsingHeader';
import ContentInfo from '@/components/content/ContentInfo';
import GetSmCoinButton from '@/components/GetSmCoinButton';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import ContentDetailSkeleton from '@/components/skeleton/ContentDetailSkeleton';
import { Button } from '@/components/ui/Button';
import { SKIP_WITH_COIN_COST } from '@/constant/config';
import { useContent } from '@/providers/ContentProvider';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { Content } from '@/types/content.type';
import { canAccessPremiumContent } from '@/utils/subscriptionAccess';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Share,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { InterstitialAd, TestIds } from 'react-native-google-mobile-ads';

const HEADER_MAX_HEIGHT = 300;
const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-1115499314550450/5516302167';
const interstitialIOSAdUnitId = TestIds.INTERSTITIAL;

const ContentDetailScreen = () => {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const router = useRouter();
  const { theme } = useTheme();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const { fetchContentById, progressReading, progressWatching } = useContent();
  const { updateProfile, profile } = useProfile();
  const { showToast } = useToast();
  const [showAdGate, setShowAdGate] = useState(false);
  const isPremium = profile?.subscription?.status === 'active' &&
    profile?.subscription?.plan !== 'Free';
  const canAccessPremium = canAccessPremiumContent(isPremium);
  const preloadedAd = useRef<InterstitialAd | null>(null);

  const inProgress =
    content?.mode === 'reading' ? progressReading : progressWatching;

  const loadContent = useCallback(async () => {
    if (!contentId) return;

    setLoading(true);
    try {
      const data = await fetchContentById(contentId, true);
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
  }, [contentId, fetchContentById, router, showToast]);

  useFocusEffect(
    useCallback(() => {
      loadContent();
    }, [loadContent]),
  );

  useEffect(() => {
    const adId = Platform.select({
      ios: interstitialIOSAdUnitId,
      android: interstitialAdUnitId,
      default: interstitialAdUnitId,
    });

    const ad = InterstitialAd.createForAdRequest(adId);
    ad.load();
    preloadedAd.current = ad;
  }, []);

  const proceed = useCallback(() => {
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
  }, [content, router]);

  const handleStart = useCallback(() => {
    if (!content) return;

    if (isPremium) {
      proceed();
      return;
    }

    if (canAccessPremium && content.package === 'premium') {
      proceed();
      return;
    }

    if (content.package === 'free' && !isPremium) {
      setShowAdGate(true);
      return;
    }

    if (content.package === 'premium' && !isPremium) {
      return;
    }

    proceed();
  }, [canAccessPremium, content, isPremium, proceed]);

  const handleShare = useCallback(async () => {
    if (!content) return;

    try {
      const shareLink = 'https://smcomicsapp.com/content';
      await Share.share({
        message: `${shareLink}/${content.id}`,
        url: content?.thumbnail,
        title: content?.title,
      });
    } catch (error) {
      console.error('Error sharing content:', error);
    }
  }, [content]);

  const handleAdComplete = useCallback(() => {
    setShowAdGate(false);
    proceed();
  }, [proceed]);

  const handleSkipWithCoin = useCallback(() => {
    if (!profile) {
      showToast('User profile not found', 'error');
      return;
    }

    if (profile.coins < SKIP_WITH_COIN_COST) {
      showToast('Not enough SM Coins to skip the ad', 'warning');
      return;
    }

    setShowAdGate(false);
    updateProfile({
      coins: profile.coins - SKIP_WITH_COIN_COST,
    });
    proceed();
  }, [profile, proceed, showToast, updateProfile]);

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
          { useNativeDriver: false },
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
              content.package === 'premium' && !canAccessPremium
                ? 'row'
                : 'column',
            justifyContent: 'center',
            alignItems:
              content.package === 'premium' && !canAccessPremium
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
            content.package === 'premium' && !canAccessPremium
              ? 'Subscribe To View'
              : contentInUserProgress
                ? 'Continue'
                : 'Start'
          }
          icon={
            content.package === 'premium' && !canAccessPremium
              ? 'lock-closed'
              : 'book'
          }
          variant={contentInUserProgress ? 'secondary' : 'primary'}
          disabled={content.package === 'premium' && !canAccessPremium}
        />
        {content.package === 'premium' && !canAccessPremium && (
          <GetSmCoinButton />
        )}
      </View>
      <AdGate
        visible={showAdGate}
        onAdComplete={handleAdComplete}
        onSkipWithCoin={handleSkipWithCoin}
        onClose={() => setShowAdGate(false)}
        preloadedAd={preloadedAd.current ?? undefined}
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
