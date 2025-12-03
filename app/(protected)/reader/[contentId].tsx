import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { GlassCard } from '@/components/ui/GlassCard';
import { firestore } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Pdf from 'react-native-pdf';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ContentReaderScreen = () => {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { fetchContentById } = useContent();
  const { showToast } = useToast();

  const [content, setContent] = useState<Content | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfLoadProgress, setPdfLoadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [position, setPosition] = useState(0);
  //   const [length, setLength] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const controlsOpacity = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null);
  const pdfOpacity = useRef(new Animated.Value(0)).current;
  const skeletonOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadContent();
  }, [contentId]);

  useEffect(() => {
    if (showControls && content && !isLoading) {
      // controlsTimeout.current = setTimeout(() => {
      //   hideControls();
      // }, 3000);
    }
    return () => {
      if (controlsTimeout.current) {
        clearTimeout(controlsTimeout.current);
      }
    };
  }, [showControls, content, isLoading]);

  const loadContent = async () => {
    setIsLoading(true);
    setPdfLoadProgress(0);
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
  };

  const trackView = async (contentData: any) => {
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
  };

  const toggleControls = () => {
    if (showControls) {
      hideControls();
    } else {
      showControlsAnimation();
    }
  };

  const showControlsAnimation = () => {
    if (controlsTimeout.current) {
      clearTimeout(controlsTimeout.current);
    }
    setShowControls(true);
    Animated.timing(controlsOpacity, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const hideControls = () => {
    Animated.timing(controlsOpacity, {
      toValue: 0,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setShowControls(false);
    });
  };

  const handleSaveProgress = async () => {
    if (!user?.uid || !content) return;

    setIsSaving(true);
    try {
      const userDocRef = doc(firestore, 'users', user.uid);
      const contentRef = doc(firestore, 'contents', contentId);
      const analyticsRef = doc(firestore, 'analytics', 'analytics');

      // Always increment total views + global reads
      await Promise.all([
        updateDoc(contentRef, { totalViews: increment(1) }),
        updateDoc(analyticsRef, { views: increment(1) }),
      ]);

      const finishedBook = position === content.length;

      const contentProgressDoc = doc(
        collection(userDocRef, 'contentProgress'),
        contentId
      );

      if (finishedBook) {
        await Promise.all([
          updateDoc(contentRef, { totalCompletions: increment(1) }),
          updateDoc(analyticsRef, { completion: increment(1) }),
        ]);

        // Save reading progress (completed)
        await setDoc(
          contentProgressDoc,
          {
            id: contentId,
            length: content.length,
            position: position,
            completions: increment(1),
            status: 'completed',
            lastRead: serverTimestamp(),
          },
          { merge: true }
        );

        // Reward coins
        const coinIncrementValue = content.package === 'premium' ? 5 : 1;

        await updateDoc(userDocRef, {
          coins: increment(coinIncrementValue),
        });
      } else {
        // Save reading progress (in progress)
        await setDoc(
          contentProgressDoc,
          {
            id: contentId,
            length: content.length,
            position,
            status: 'in_progress',
            lastRead: serverTimestamp(),
          },
          { merge: true }
        );
      }

      showToast('Progress saved', 'success');
    } catch (error) {
      console.error('Error saving progress:', error);
      showToast('Failed to save progress', 'error');
    } finally {
      setTimeout(() => {
        setIsSaving(false);
        router.back();
      }, 500);
    }
  };

  const renderLoadingSkeleton = () => {
    const progressPercentage = Math.round(pdfLoadProgress * 100);
    return (
      <BackgroundWrapper>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.skeletonContainer,
            { opacity: skeletonOpacity },
          ]}
        >
          {pdfLoadProgress > 0 && (
            <View style={styles.progressRingContainer}>
              <View
                style={[
                  styles.progressRingOuter,
                  { borderColor: theme.colors.surface + '40' },
                ]}
              >
                <Animated.View
                  style={[
                    styles.progressRingInner,
                    {
                      borderColor: theme.colors.primary,
                      transform: [
                        {
                          rotate: progressAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '360deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.progressPercentage,
                  { color: theme.colors.primary },
                ]}
              >
                {progressPercentage}%
              </Text>
            </View>
          )}
          <GlassCard variant="elevated" style={styles.skeletonCard}>
            <View
              style={[
                styles.skeletonImage,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View style={styles.skeletonContent}>
              <View
                style={[
                  styles.skeletonTitle,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
              <View
                style={[
                  styles.skeletonText,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
              <View
                style={[
                  styles.skeletonText,
                  { backgroundColor: theme.colors.surface, width: '60%' },
                ]}
              />
            </View>
          </GlassCard>
          <Text
            style={[styles.loadingText, { color: theme.colors.textSecondary }]}
          >
            {progressPercentage < 100
              ? 'Loading your content...'
              : 'Almost ready!'}
          </Text>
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
        </Animated.View>
      </BackgroundWrapper>
    );
  };

  if (isLoading) {
    return renderLoadingSkeleton();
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
        <Animated.View style={[styles.pdfWrapper]}>
          <Pdf
            source={{ uri: content.contentUrl, cache: true }}
            trustAllCerts={false}
            onLoadProgress={(percent) => {
              console.log('percent', percent);
              setPdfLoadProgress(percent);
              progressAnim.setValue(percent);
            }}
            onLoadComplete={() => {
              console.log('PDF loaded successfully');
              setPosition(1);

              Animated.parallel([
                Animated.timing(skeletonOpacity, {
                  toValue: 0,
                  duration: 300,
                  useNativeDriver: true,
                }),
                Animated.timing(pdfOpacity, {
                  toValue: 1,
                  duration: 300,
                  useNativeDriver: true,
                }),
              ]).start();
            }}
            onPageChanged={(pageNumber) => {
              console.log(pageNumber);
              setPosition(pageNumber);
              showControlsAnimation();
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
        </Animated.View>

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
          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: theme.colors.primary + '20' },
            ]}
            onPress={toggleControls}
          >
            <Ionicons name="options" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Progress Bar */}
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
        </Animated.View>
        {/* Quick Page Indicator */}
        {!showControls && (
          <View
            style={[
              styles.quickIndicator,
              { backgroundColor: theme.colors.surfaceVariant + 'CC' },
            ]}
          >
            <Text
              style={[styles.quickIndicatorText, { color: theme.colors.text }]}
            >
              {position} / {content?.length}
            </Text>
          </View>
        )}
        {/* Saving Modal */}
        <Modal
          transparent={true}
          animationType="fade"
          visible={isSaving}
          onRequestClose={() => {}}
        >
          <View style={styles.modalBackground}>
            <GlassCard variant="elevated" style={styles.modalContainer}>
              <View style={styles.savingLoader}>
                <View
                  style={[
                    styles.savingSpinner,
                    { borderColor: theme.colors.primary + '20' },
                  ]}
                >
                  <View
                    style={[
                      styles.savingSpinnerInner,
                      { borderColor: theme.colors.primary },
                    ]}
                  />
                </View>
                <Text style={[styles.modalText, { color: theme.colors.text }]}>
                  Saving your progress...
                </Text>
              </View>
            </GlassCard>
          </View>
        </Modal>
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
    marginTop: 20,
  },
  dot: {
    width: 12,
    height: 12,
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
});
export default ContentReaderScreen;
