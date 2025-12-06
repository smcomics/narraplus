import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { firestore } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useContent } from '@/providers/ContentProvider';
import { useToast } from '@/providers/ToastProvider';
import { Ionicons } from '@expo/vector-icons';
import {
  VideoFullscreenUpdate as FullscreenUpdate,
  ResizeMode,
  Video,
} from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import {
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, StatusBar, StyleSheet, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MediaPlayerScreen = () => {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const router = useRouter();
  const { user } = useAuth();
  const { fetchContentById } = useContent();
  const { showToast } = useToast();

  const videoRef = useRef<Video>(null);
  const [content, setContent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<any>(null);

  // --- Load video content ---
  useEffect(() => {
    const loadContent = async () => {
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
    };

    if (contentId) loadContent();
  }, [contentId]);

  // --- Track unique viewer ---
  const trackView = async (contentData: any) => {
    if (!user?.uid || !contentId) return;
    try {
      const contentRef = doc(firestore, 'contents', contentId);
      const currentViewIds = Array.isArray(contentData.viewerIds)
        ? [...contentData.viewerIds]
        : [];
      if (!currentViewIds.includes(user.uid)) {
        currentViewIds.push(user.uid);
        await updateDoc(contentRef, { viewerIds: currentViewIds });
      }
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };

  // --- Handle screen rotation ---
  const handleFullscreenUpdate = async ({ fullscreenUpdate }: any) => {
    try {
      if (fullscreenUpdate === FullscreenUpdate.PLAYER_DID_PRESENT) {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE
        );
      } else if (fullscreenUpdate === FullscreenUpdate.PLAYER_WILL_DISMISS) {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT
        );
      }
    } catch (error) {
      console.error('Error changing orientation:', error);
    }
  };

  // --- Save video progress ---
  const handleSaveProgress = async (status?: any) => {
    if (!user?.uid || !content) return;
    if (!status?.isLoaded) return;

    setIsSaving(true);
    try {
      const userDocRef = doc(firestore, 'users', user.uid);
      const contentRef = doc(firestore, 'contents', contentId);
      const analyticsRef = doc(firestore, 'analytics', 'analytics');
      const contentProgressDoc = doc(
        collection(userDocRef, 'contentProgress'),
        contentId
      );

      const duration = status.durationMillis ?? 0;
      const position = status.positionMillis ?? 0;
      const isComplete = duration > 0 && position >= duration * 0.95; // 95% watched = complete

      // Always increment total views & analytics views once
      await Promise.all([
        updateDoc(contentRef, { totalViews: increment(1) }),
        updateDoc(analyticsRef, { views: increment(1) }),
      ]);

      if (isComplete) {
        // Mark as completed
        await Promise.all([
          updateDoc(contentRef, { totalCompletions: increment(1) }),
          updateDoc(analyticsRef, { completion: increment(1) }),
        ]);

        await setDoc(
          contentProgressDoc,
          {
            id: contentId,
            length: duration,
            position,
            completions: increment(1),
            status: 'completed',
            lastRead: serverTimestamp(),
            mode: 'watching',
          },
          { merge: true }
        );

        // Reward coins
        const coinIncrementValue = content.package === 'premium' ? 5 : 1;
        await updateDoc(userDocRef, { coins: increment(coinIncrementValue) });

        showToast('Video completed! 🎉 Coins rewarded.', 'success');
      } else {
        // Still in progress
        await setDoc(
          contentProgressDoc,
          {
            id: contentId,
            length: duration,
            position,
            status: 'in_progress',
            lastRead: serverTimestamp(),
            mode: 'watching',
          },
          { merge: true }
        );
        showToast('Progress saved', 'success');
      }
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

  // --- Track playback progress updates ---
  const handlePlaybackStatusUpdate = (status: any) => {
    if (!status?.isLoaded) return;
    setPlaybackStatus(status);
  };

  if (isLoading || !content) {
    return (
      <BackgroundWrapper variant="withCircles">
        <View style={styles.loadingContainer}>
          <Ionicons name="videocam" size={64} color="#C82BBE" />
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={{ position: 'absolute', top: 40, left: 20, zIndex: 10 }}>
        <Back onPress={() => handleSaveProgress(playbackStatus)} />
      </View>

      <Video
        ref={videoRef}
        source={{ uri: content.contentUrl }}
        style={styles.video}
        useNativeControls
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
        onFullscreenUpdate={handleFullscreenUpdate}
        onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  video: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
});

export default MediaPlayerScreen;
