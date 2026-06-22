import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { firestore } from '@/firebase';
import { useContentProgressSaver } from '@/hooks/useContentProgressSaver';
import { useAuth } from '@/providers/AuthProvider';
import { useContent } from '@/providers/ContentProvider';
import { useToast } from '@/providers/ToastProvider';
import { Ionicons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useVideoPlayer, VideoSource, VideoView } from 'expo-video';
import { doc, updateDoc } from 'firebase/firestore';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MediaPlayerScreen = () => {
  const { contentId } = useLocalSearchParams<{ contentId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { fetchContentById } = useContent();
  const { showToast } = useToast();

  const [content, setContent] = useState<any>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  const [showLoader, setShowLoader] = useState(true);
  const [hasTrackedView, setHasTrackedView] = useState(false);
  const { saveProgress } = useContentProgressSaver();

  const videoSource: VideoSource | null = useMemo(
    () =>
      content?.contentUrl
        ? { uri: content.contentUrl, useCaching: false }
        : null,
    [content?.contentUrl],
  );

  const player = useVideoPlayer(videoSource, (p) => {
    p.play();
  });

  const { status } = useEvent(player, 'statusChange', {
    status: player.status,
  });

  const loadContent = useCallback(async () => {
    if (!contentId) return;

    setIsLoadingContent(true);
    try {
      const data = await fetchContentById(contentId);
      if (!data) {
        showToast('Content not found', 'error');
        router.back();
        return;
      }
      setContent(data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load content', 'error');
      router.back();
    } finally {
      setIsLoadingContent(false);
    }
  }, [contentId, fetchContentById, router, showToast]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const cleanupPlayer = useCallback(async () => {
    try {
      player.pause();
      player.seekBy(0);
      player.replace(null);

      // Give Android time to release MediaCodec
      await new Promise((res) => setTimeout(res, 150));
    } catch (e) {
      console.log('Cleanup error', e);
    }
  }, [player]);

  useEffect(() => {
    return () => {
      cleanupPlayer();
    };
  }, [cleanupPlayer]);

  useEffect(() => {
    if (!content || !user?.uid || hasTrackedView) return;

    const trackView = async () => {
      try {
        const contentRef = doc(firestore, 'contents', contentId);
        const viewerIds = Array.isArray(content.viewerIds)
          ? content.viewerIds
          : [];

        if (!viewerIds.includes(user.uid)) {
          await updateDoc(contentRef, {
            viewerIds: [...viewerIds, user.uid],
          });
        }

        setHasTrackedView(true);
      } catch (err) {
        console.error('Track view error:', err);
      }
    };

    trackView();
  }, [content, contentId, hasTrackedView, user?.uid]);

  const lockLandscape = async () => {
    await ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE,
    );
  };

  const lockPortrait = async () => {
    await ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT,
    );
  };

  const handleSaveProgress = useCallback(async () => {
    if (!user?.uid || !content) return;

    router.back();

    saveProgress({
      userId: user.uid,
      contentId,
      content,
      duration: player.duration ?? 0,
      position: player.currentTime ?? 0,
      mode: 'watching',
    }).then((completed) => {
      if (completed) {
        showToast('Video completed! 🎉 Coins rewarded.', 'success');
      }
    });
  }, [content, contentId, player.currentTime, player.duration, router, saveProgress, showToast, user?.uid]);

  if (isLoadingContent || !content) {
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

      <View style={styles.backButton}>
        <Back onPress={handleSaveProgress} />
      </View>

      <VideoView
        player={player}
        surfaceType="surfaceView"
        style={styles.video}
        contentFit="contain"
        nativeControls
        onFirstFrameRender={() => setShowLoader(false)}
        onFullscreenEnter={lockLandscape}
        onFullscreenExit={lockPortrait}
      />

      {(showLoader || status === 'loading') && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loaderText}>Loading video…</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorText}>Failed to load video</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => player.replace(videoSource!)}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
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

  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 10,
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loaderText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },

  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },

  errorText: {
    color: '#fff',
    marginBottom: 12,
  },

  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#C82BBE',
    borderRadius: 6,
  },

  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default MediaPlayerScreen;
