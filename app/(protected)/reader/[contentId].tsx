import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { firestore } from '@/firebase';
import { useContentProgressSaver } from '@/hooks/useContentProgressSaver';
import { useAuth } from '@/providers/AuthProvider';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, updateDoc } from 'firebase/firestore';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { Circle, Svg } from 'react-native-svg';
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ContentReaderScreen = () => {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { fetchContentById, fetchContentsByCollection } = useContent();
  const { showToast } = useToast();

  const [content, setContent] = useState<Content | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [position, setPosition] = useState(0);
  const { saveProgress } = useContentProgressSaver();
  const [nextEpisode, setNextEpisode] = useState<Content | null>(null);
  const controlsOpacity = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const skeletonOpacity = useRef(new Animated.Value(1)).current;
  const [isSaving, setIsSaving] = useState(false);
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);
  const SIZE = 120;
  const STROKE_WIDTH = 10;
  const RADIUS = (SIZE - STROKE_WIDTH) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const totalPages = content?.length ?? 0;

  const percentComplete = useMemo(() => {
    if (!totalPages) return 0;
    const p = (position / totalPages) * 100;
    return Math.max(0, Math.min(100, Math.round(p)));
  }, [position, totalPages]);

  const isCompleted = percentComplete >= 100;

  const trackView = useCallback(
    async (contentData: any) => {
      if (!user?.uid || !contentId) return;
      try {
        const contentRef = doc(firestore, 'contents', contentId);
        const currentViewIds = Array.isArray(contentData.viewIds)
          ? [...contentData.viewIds]
          : [];
        if (!currentViewIds.includes(user.uid)) {
          currentViewIds.push(user.uid);
          await updateDoc(contentRef, {
            viewIds: currentViewIds,
          });
        }
      } catch (error) {
        console.error('Error tracking view:', error);
      }
    },
    [contentId, user?.uid],
  );

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchContentById(contentId);
      if (data) {
        setContent(data);
        await trackView(data);
      } else {
        showToast('Content not found', 'error');
        router.back();
      }
    } catch (error) {
      console.error('Error loading content:', error);
      showToast('Failed to load content', 'error');
      router.back();
    } finally {
      setIsLoading(false);
    }
  }, [contentId, fetchContentById, router, showToast, trackView]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    if (!content) return;

    fetchContentsByCollection(content.collectionId).then((episodes) => {
      const sorted = [...episodes].sort(
        (a, b) => a.collectionNum - b.collectionNum,
      );
      const next = sorted.find((e) => e.collectionNum > content.collectionNum);
      setNextEpisode(next ?? null);
    });
  }, [content, fetchContentsByCollection]);

  const handleSaveProgress = useCallback(async () => {
    if (!user?.uid || !content) return;
    if (isSaving) return;
    setIsSaving(true);

    router.back();

    saveProgress({
      userId: user.uid,
      contentId,
      content,
      duration: content.length,
      position,
      mode: 'reading',
    }).then((completed) => {
      if (completed) {
        showToast('Book completed! 🎉 Coins rewarded.', 'success');
      }
    }).finally(() => {
      setIsSaving(false);
    });
  }, [
    content,
    contentId,
    isSaving,
    position,
    router,
    saveProgress,
    showToast,
    user?.uid,
  ]);

  const handleGoNextEpisode = useCallback(() => {
    if (!nextEpisode) return;
    if (!user?.uid || !content) return;

    router.replace(`/reader/${nextEpisode.id}` as any);

    saveProgress({
      userId: user.uid,
      contentId,
      content,
      duration: content.length,
      position,
      mode: 'reading',
    }).then((completed) => {
      if (completed) {
        showToast('Book completed! 🎉 Coins rewarded.', 'success');
      }
    });
  }, [
    content,
    contentId,
    nextEpisode,
    position,
    router,
    saveProgress,
    showToast,
    user?.uid,
  ]);

  const renderLoadingSkeleton = (progress: number) => {
    const progressPercentage = Math.round(progress * 100);

    const animatedProgress = progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [CIRCUMFERENCE, 0],
    });

    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.skeletonContainer,
          { opacity: skeletonOpacity },
        ]}
      >
        <View
          style={{
            width: SIZE,
            height: SIZE,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Svg width={SIZE} height={SIZE}>
            <Circle
              stroke="rgba(255,255,255,0.2)"
              fill="none"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeWidth={STROKE_WIDTH}
            />

            <AnimatedCircle
              stroke={theme.colors.primary}
              fill="none"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${CIRCUMFERENCE}`}
              strokeDashoffset={animatedProgress}
              strokeLinecap="round"
              rotation="-90"
              origin={`${SIZE / 2}, ${SIZE / 2}`}
            />
          </Svg>

          {/* Centered Percentage */}
          <View
            style={{
              position: 'absolute',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={styles.progressText}>{progressPercentage}%</Text>
          </View>
        </View>
        <View style={styles.dotsContainer}>
          {[0, 1, 2].map((i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: progressAnim.interpolate({
                    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                    outputRange: [0.3, 0.6, 0.9, 0.6, 0.3, 0.3],
                  }),
                  transform: [
                    {
                      scale: progressAnim.interpolate({
                        inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                        outputRange: [0.8, 1, 1.2, 1, 0.8, 0.8],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <BackgroundWrapper
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        <ActivityIndicator />
      </BackgroundWrapper>
    );
  }

  if (!content) {
    return (
      <BackgroundWrapper variant="withCircles">
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={60}
            color={theme.colors.error}
          />
          <Text style={[styles.errorText, { color: theme.colors.text }]}>
            Content data is missing or invalid.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={router.back}>
            <Text
              style={[styles.backButtonText, { color: theme.colors.primary }]}
            >
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <StatusBar hidden={true} />
      <View style={styles.container}>
        <Pdf
          source={{ uri: content.contentUrl, cache: false }}
          trustAllCerts={false}
          showsVerticalScrollIndicator={true}
          showsHorizontalScrollIndicator={true}
          renderActivityIndicator={(progress) =>
            renderLoadingSkeleton(progress)
          }
          onLoadProgress={(percent) => {
            progressAnim.setValue(percent);
          }}
          onLoadComplete={() => {
            setPosition(1);
          }}
          onPageChanged={(pageNumber) => {
            setPosition(pageNumber);
          }}
          onError={(error) => {
            console.error('PDF Error:', error);
            setIsLoading(false);
            showToast('Failed to load PDF', 'error');
          }}
          style={styles.pdf}
          spacing={10}
          enablePaging={true}
        />

        <Animated.View
          style={[
            styles.headerControls,
            {
              opacity: controlsOpacity,
              backgroundColor: theme.colors.surfaceVariant + 'CC',
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: theme.colors.primary + '20' },
            ]}
            onPress={handleSaveProgress}
            disabled={isSaving}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={
                isSaving ? theme.colors.textSecondary : theme.colors.primary
              }
            />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text
              style={[styles.headerTitle, { color: theme.colors.text }]}
              numberOfLines={1}
            >
              {content.title}
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { color: theme.colors.textSecondary },
              ]}
              numberOfLines={1}
            >
              Page {position} of {content.length}
            </Text>
          </View>
          <Image
            source={{ uri: content.thumbnail }}
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              objectFit: 'cover',
            }}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.progressContainer,
            {
              opacity: controlsOpacity,
              backgroundColor: theme.colors.surfaceVariant + 'CC',
            },
          ]}
        >
          <View
            style={[
              styles.progressBar,
              { backgroundColor: theme.colors.surface + '80' },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(position / content?.length) * 100}%`,
                  backgroundColor: theme.colors.primary,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: theme.colors.text }]}>
            {Math.round((position / content?.length) * 100)}% Complete
          </Text>

          {isCompleted && (
            <View style={styles.completedBox}>
              {nextEpisode ? (
                <>
                  <Text
                    style={[
                      styles.completedTitle,
                      { color: theme.colors.text },
                    ]}
                  >
                    Next Episode
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.nextEpisodeButton,
                      { backgroundColor: theme.colors.primary },
                    ]}
                    onPress={handleGoNextEpisode}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.nextEpisodeButtonText,
                        { color: theme.colors.fillText },
                      ]}
                      numberOfLines={1}
                    >
                      Continue: {nextEpisode.title} ({nextEpisode.tagLine})
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color={theme.colors.fillText}
                    />
                  </TouchableOpacity>
                </>
              ) : (
                <Text
                  style={[
                    styles.completedSubtitle,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  You’re all caught up. More episodes coming soon.
                </Text>
              )}
            </View>
          )}
        </Animated.View>
      </View>
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pdfWrapper: {
    ...StyleSheet.absoluteFillObject,
  },
  pdfContainer: {
    flex: 1,
  },
  pdf: {
    flex: 1,
    width: screenWidth,
    height: screenHeight,
  },
  skeletonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 30,
    backgroundColor: 'transparent',
  },
  progressRingContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  progressRingOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRingInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 4,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: 'transparent',
    position: 'absolute',
  },
  progressPercentage: {
    position: 'absolute',
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },
  skeletonCard: {
    width: '100%',
    maxWidth: 400,
    height: 300,
    padding: 0,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    height: '60%',
    borderRadius: 12,
  },
  skeletonContent: {
    padding: 20,
    gap: 12,
  },
  skeletonTitle: {
    height: 24,
    borderRadius: 6,
    width: '70%',
  },
  skeletonText: {
    height: 16,
    borderRadius: 4,
    width: '90%',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
    marginTop: 10,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 6,
  },
  headerControls: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 20,
    zIndex: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    marginTop: 2,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
    padding: 20,
    borderRadius: 20,
    zIndex: 20,
  },
  progressBar: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    textAlign: 'center',
    color: '#fff',
  },
  quickIndicator: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 30,
    right: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    zIndex: 15,
  },
  quickIndicatorText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  modalBackground: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 30,
  },
  modalContainer: {
    padding: 30,
    alignItems: 'center',
  },
  savingLoader: {
    alignItems: 'center',
    gap: 20,
  },
  savingSpinner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  savingSpinnerInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  modalText: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontFamily: 'Fredoka_500Medium',
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButtonText: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  completedBox: { gap: 10, marginTop: 4 },
  completedTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  completedSubtitle: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
  },
  nextEpisodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    gap: 10,
  },
  nextEpisodeButtonText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
});
export default ContentReaderScreen;
