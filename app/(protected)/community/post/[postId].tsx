import { PostActions } from '@/components/community/PostActions';
import { PostDetailComments } from '@/components/community/PostDetailComments';
import { PostMedia } from '@/components/community/PostMedia';
import { UserAvatar } from '@/components/community/UserAvatar';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { TimeAgo } from '@/components/TimeAgo';
import { AlertModal } from '@/components/ui/AlertModal';
import Back from '@/components/ui/Back';
import { GlassCard } from '@/components/ui/GlassCard';
import Loading from '@/components/ui/Loading';
import { useAlert } from '@/hooks/useAlert';
import { useAuth } from '@/providers/AuthProvider';
import { useCommunity } from '@/providers/CommunityProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Post } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function PostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showAlert, alertState } = useAlert();
  const { fetchPostById, likePost, deletePost, reportContent, blockUser } =
    useCommunity();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<ScrollView>(null);

  const isLiked = useMemo(
    () => Boolean(user && post && post.likes.includes(user.uid)),
    [post, user],
  );
  const isOwnPost = post?.userId === user?.uid;

  const loadPost = useCallback(async () => {
    if (!postId) return;

    setLoading(true);
    try {
      const data = await fetchPostById(postId);
      if (!data) {
        await showAlert({
          title: 'Post Not Found',
          message: 'This post is no longer available.',
          type: 'info',
          confirmText: 'OK',
        });
        router.back();
        return;
      }
      setPost(data);
    } catch (error) {
      console.error('Failed to load post', error);
      await showAlert({
        title: 'Error',
        message: 'Failed to load this post.',
        type: 'error',
        confirmText: 'OK',
      });
      router.back();
    } finally {
      setLoading(false);
    }
  }, [fetchPostById, postId, router, showAlert]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleLike = async () => {
    if (!user || !post) return;
    await likePost({ postId: post.id, userId: user.uid });
  };

  const handleDelete = async () => {
    if (!post) return;

    const confirm = await showAlert({
      title: 'Delete Post?',
      message: 'Are you sure you want to delete this post?',
      type: 'confirm',
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });

    if (!confirm) return;

    await deletePost(post.id);
    router.back();
  };

  const handleReportPost = async () => {
    if (!post) return;

    const confirm = await showAlert({
      title: 'Report Post?',
      message: 'We will review this content within 24 hours.',
      type: 'confirm',
      confirmText: 'Report',
      cancelText: 'Cancel',
    });

    if (!confirm) return;

    await reportContent({
      targetType: 'post',
      targetId: post.id,
      postId: post.id,
      ownerUserId: post.userId,
      reason: 'User reported objectionable post content from app',
    });
  };

  const handleBlockUser = async () => {
    if (!post) return;

    const confirm = await showAlert({
      title: 'Block User?',
      message:
        'This user will be removed from your feed immediately and reported to moderation.',
      type: 'confirm',
      confirmText: 'Block',
      cancelText: 'Cancel',
      destructive: true,
    });

    if (!confirm) return;

    await blockUser(post.userId, post.id);
    router.back();
  };

  const handleShare = async () => {
    if (!post) return;

    const shareLink = `https://smcomicsapp.com/community/post/${post.id}`;
    try {
      await Share.share({
        message: shareLink,
        url: shareLink,
        title: post.content.slice(0, 60),
      });
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };

  const handleComment = () => {
    scrollRef.current?.scrollToEnd({ animated: true });
  };

  if (loading || !post) {
    return (
      <BackgroundWrapper variant="withCircles">
        <Loading />
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper variant="withCircles">
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Back title="Post" />

        <GlassCard variant="elevated" style={styles.postCard}>
          <View style={styles.header}>
            <UserAvatar user={post.author} />
            <View style={styles.userInfo}>
              <View style={styles.nameRow}>
                <Text style={[styles.userName, { color: theme.colors.text }]}>
                  {post.author.name}
                </Text>
                {post.author.isVerified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={theme.colors.primary}
                  />
                )}
              </View>
              <TimeAgo date={post.createdAt} />
            </View>
            {isOwnPost ? (
              <TouchableOpacity
                onPress={handleDelete}
                style={styles.menuButton}
              >
                <Ionicons
                  name="trash-outline"
                  size={16}
                  color={theme.colors.error}
                />
              </TouchableOpacity>
            ) : (
              <View style={styles.postSafetyActions}>
                <TouchableOpacity
                  onPress={handleReportPost}
                  style={styles.menuButton}
                >
                  <Ionicons
                    name="flag-outline"
                    size={16}
                    color={theme.colors.textSecondary}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleBlockUser}
                  style={styles.menuButton}
                >
                  <Ionicons
                    name="ban-outline"
                    size={16}
                    color={theme.colors.error}
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Text style={[styles.content, { color: theme.colors.text }]}>
            {post.content}
          </Text>

          {post.media && post.media.length > 0 && (
            <PostMedia media={post.media} />
          )}

          <View style={styles.stats}>
            <Text
              style={[styles.statText, { color: theme.colors.textSecondary }]}
            >
              {post.likes.length} likes
            </Text>
            <Text
              style={[styles.statText, { color: theme.colors.textSecondary }]}
            >
              {post.totalComments} comments
            </Text>
            <Text
              style={[styles.statText, { color: theme.colors.textSecondary }]}
            >
              {post.shares} shares
            </Text>
          </View>

          <PostActions
            isLiked={isLiked}
            onLike={handleLike}
            onComment={handleComment}
            onShare={handleShare}
          />
        </GlassCard>

        <PostDetailComments post={post} />
      </ScrollView>

      <AlertModal {...alertState} />
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  postCard: {
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  menuButton: {
    padding: 4,
  },
  postSafetyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Fredoka_400Regular',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 4,
  },
  statText: {
    fontSize: 13,
    fontFamily: 'Fredoka_500Medium',
  },
});
