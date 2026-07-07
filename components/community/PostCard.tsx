import { GlassCard } from '@/components/ui/GlassCard';
import { firestore } from '@/firebase';
import { useAlert } from '@/hooks/useAlert';
import { useAuth } from '@/providers/AuthProvider';
import { useCommunity } from '@/providers/CommunityProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Post } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { doc, increment, updateDoc } from 'firebase/firestore';
import React, { memo, useState } from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TimeAgo } from '../TimeAgo';
import { AlertModal } from '../ui/AlertModal';
import { CommentSection } from './CommentSection';
import { PostActions } from './PostActions';
import { PostMedia } from './PostMedia';
import { UserAvatar } from './UserAvatar';

interface PostCardProps {
  post: Post;
}

const MAX_CONTENT_LINES = 10;

const PostCardComponent: React.FC<PostCardProps> = ({ post }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { likePost, deletePost, reportContent, blockUser } = useCommunity();
  const [showComments, setShowComments] = useState(false);
  const [isContentTruncated, setIsContentTruncated] = useState(false);
  const { showAlert, alertState } = useAlert();

  const isLiked = user ? post.likes.includes(user.uid) : false;
  const isOwnPost = user?.uid === post.userId;
  const openPostDetail = () => {
    router.push(`/(protected)/community/post/${post.id}` as any);
  };

  const handleLike = () => {
    if (!user) return;
    likePost({ postId: post.id, userId: user.uid });
  };

  const handleDelete = async () => {
    const confirm = await showAlert({
      title: 'Delete Post?',
      message: 'Are you sure you want to delete this post?',
      type: 'confirm',
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });

    if (confirm) {
      deletePost(post.id);
    }
  };

  const handleReportPost = async () => {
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
  };

  const onSharePress = async (item: Post) => {
    const shareLink = `https://smcomicsapp.com/community/post/${item.id}`;
    try {
      const result = await Share.share({
        message: shareLink,
        url: shareLink,
        title: item.content.slice(0, 60),
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Content shared successfully
          const blogRef = doc(firestore, 'posts', item.id);

          await updateDoc(blogRef, {
            shares: increment(1),
          });
          console.log('Content shared successfully');
        } else {
          // Share canceled
          console.log('Share canceled');
        }
      } else if (result.action === Share.dismissedAction) {
        // Share dismissed
        console.log('Share dismissed');
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.log('Error sharing content:', message);
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.92} onPress={openPostDetail}>
      <GlassCard variant="elevated" style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <UserAvatar user={post.author} />
          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text
                style={[
                  styles.userName,
                  { color: theme.colors.text, textTransform: 'capitalize' },
                ]}
              >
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
            <TouchableOpacity onPress={handleDelete} style={styles.menuButton}>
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

        {/* Content */}
        <Text
          numberOfLines={MAX_CONTENT_LINES}
          ellipsizeMode="tail"
          onTextLayout={(event) => {
            setIsContentTruncated(
              event.nativeEvent.lines.length > MAX_CONTENT_LINES,
            );
          }}
          style={[styles.content, { color: theme.colors.text }]}
        >
          {post.content}
        </Text>

        {isContentTruncated && (
          <TouchableOpacity onPress={openPostDetail} activeOpacity={0.8}>
            <Text style={[styles.viewMore, { color: theme.colors.primary }]}>
              View more
            </Text>
          </TouchableOpacity>
        )}

        {/* Media */}
        {post.media && post.media.length > 0 && (
          <PostMedia media={post.media} />
        )}

        {/* Stats */}
        {post.allowInteractions ? (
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
        ) : (
          <View>
            <Text
              style={[styles.statText, { color: theme.colors.textSecondary }]}
            >
              Interaction disabled
            </Text>
          </View>
        )}

        {/* Actions */}
        {post.allowInteractions && (
          <PostActions
            isLiked={isLiked}
            onLike={handleLike}
            onComment={() => setShowComments(!showComments)}
            onShare={() => {
              onSharePress(post);
            }}
          />
        )}

        <CommentSection
          visible={showComments}
          post={post}
          onClose={() => setShowComments(false)}
        />
        <AlertModal {...alertState} />
      </GlassCard>
    </TouchableOpacity>
  );
};

export const PostCard = memo(PostCardComponent);
PostCard.displayName = 'PostCard';

const styles = StyleSheet.create({
  container: {
    // marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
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
    fontSize: 15,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
    marginBottom: 12,
  },
  viewMore: {
    fontSize: 13,
    fontFamily: 'Fredoka_600SemiBold',
    marginTop: -4,
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  statText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
});
