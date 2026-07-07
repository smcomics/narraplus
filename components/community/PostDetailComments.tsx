import { TimeAgo } from '@/components/TimeAgo';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAlert } from '@/hooks/useAlert';
import { useAuth } from '@/providers/AuthProvider';
import { useCommunity } from '@/providers/CommunityProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Comment, Post } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { UserAvatar } from './UserAvatar';

interface PostDetailCommentsProps {
  post: Post;
}

export const PostDetailComments: React.FC<PostDetailCommentsProps> = ({
  post,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const {
    createComment,
    listCommentsByPostId,
    replyComment,
    likeComment,
    deleteComment,
    reportContent,
    blockUser,
  } = useCommunity();
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [creatingComment, setCreatingComment] = useState(false);
  const [likingCommentId, setLikingCommentId] = useState<string | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null,
  );
  const inputRef = useRef<TextInput>(null);

  const loadComments = useCallback(async () => {
    const response = await listCommentsByPostId(post.id);
    setComments(response || []);
  }, [listCommentsByPostId, post.id]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const updateCommentLikes = (
    current: Comment[],
    commentId: string,
    likes: string[],
  ): Comment[] =>
    current.map((comment) => {
      if (comment.id === commentId) {
        return { ...comment, likes };
      }

      if (comment.replies?.length) {
        return {
          ...comment,
          replies: comment.replies.map((reply) =>
            reply.id === commentId ? { ...reply, likes } : reply,
          ),
        };
      }

      return comment;
    });

  const handleSubmitComment = useCallback(async () => {
    if (!commentText.trim() || !user) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticComment: Comment = {
      id: tempId,
      postId: post.id,
      userId: user.uid,
      user: {
        id: user.uid,
        name: user.displayName || 'You',
        avatar: user.photoURL || undefined,
      },
      content: commentText,
      likes: [],
      replies: [],
      createdAt: new Date(),
      parentCommentId: replyingTo || undefined,
    };

    setCreatingComment(true);

    if (replyingTo) {
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === replyingTo
            ? {
                ...comment,
                replies: [...(comment.replies || []), optimisticComment],
              }
            : comment,
        ),
      );
    } else {
      setComments((prev) => [optimisticComment, ...prev]);
    }

    const replyToId = replyingTo;
    setCommentText('');
    setReplyingTo(null);

    try {
      const payload = { postId: post.id, content: commentText };
      if (replyToId) {
        await replyComment({ ...payload, parentCommentId: replyToId });
      } else {
        await createComment(payload);
      }
      await loadComments();
    } catch (error) {
      console.error('Failed to create comment:', error);
      if (replyToId) {
        setComments((prev) =>
          prev.map((comment) =>
            comment.id === replyToId
              ? {
                  ...comment,
                  replies:
                    comment.replies?.filter((reply) => reply.id !== tempId) ||
                    [],
                }
              : comment,
          ),
        );
      } else {
        setComments((prev) => prev.filter((comment) => comment.id !== tempId));
      }
    } finally {
      setCreatingComment(false);
    }
  }, [
    commentText,
    createComment,
    loadComments,
    post.id,
    replyComment,
    replyingTo,
    user,
  ]);

  const handleReportComment = async (comment: Comment) => {
    if (!user || comment.userId === user.uid) return;

    const confirm = await showAlert({
      title: 'Report Comment?',
      message: 'We will review this content within 24 hours.',
      type: 'confirm',
      confirmText: 'Report',
      cancelText: 'Cancel',
    });

    if (!confirm) return;

    await reportContent({
      targetType: 'comment',
      targetId: comment.id,
      postId: post.id,
      ownerUserId: comment.userId,
      reason: 'User reported objectionable comment content from app',
    });
  };

  const handleBlockCommentUser = async (comment: Comment) => {
    if (!user || comment.userId === user.uid) return;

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

    await blockUser(comment.userId, post.id);
    await loadComments();
  };

  const handleLikeComment = async (comment: Comment) => {
    if (!user) return;

    const isLiked = comment.likes.includes(user.uid);
    const updatedLikes = isLiked
      ? comment.likes.filter((id) => id !== user.uid)
      : [...comment.likes, user.uid];

    setComments((prev) => updateCommentLikes(prev, comment.id, updatedLikes));
    setLikingCommentId(comment.id);

    try {
      await likeComment(comment);
    } catch (error) {
      console.error('Failed to like comment:', error);
      setComments((prev) =>
        updateCommentLikes(prev, comment.id, comment.likes),
      );
    } finally {
      setLikingCommentId(null);
    }
  };

  const confirmDeleteComment = async (comment: Comment) => {
    if (!user) return;

    const commentId = comment.id;
    const isReply = comments.some((c) =>
      c.replies?.some((reply) => reply.id === commentId),
    );
    const commentToDelete = comment;

    setComments((prev) => {
      if (isReply) {
        return prev.map((parentComment) => ({
          ...parentComment,
          replies:
            parentComment.replies?.filter((reply) => reply.id !== commentId) ||
            [],
        }));
      }
      return prev.filter((c) => c.id !== commentId);
    });

    setDeletingCommentId(commentId);

    try {
      await deleteComment(post.id, comment);
    } catch (error) {
      console.error('Failed to delete comment:', error);
      if (isReply) {
        setComments((prev) =>
          prev.map((parentComment) => {
            const parentHasReply = prev.find((c) =>
              c.replies?.some((reply) => reply.id === commentId),
            );

            if (parentHasReply?.id === parentComment.id) {
              return {
                ...parentComment,
                replies: [...(parentComment.replies || []), commentToDelete],
              };
            }

            return parentComment;
          }),
        );
      } else {
        setComments((prev) => [commentToDelete, ...prev]);
      }
    } finally {
      setDeletingCommentId(null);
    }
  };

  const handleDeleteComment = async (comment: Comment) => {
    if (!user || comment.userId !== user.uid) return;

    const confirm = await showAlert({
      title: 'Delete Comment',
      message: 'Are you sure you want to delete this comment?',
      type: 'confirm',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      destructive: true,
    });

    if (confirm) {
      confirmDeleteComment(comment);
    }
  };

  const renderComment = ({ item }: { item: Comment }) => {
    const isOwner = item.userId === user?.uid;
    const isLiking = likingCommentId === item.id;
    const isDeleting = deletingCommentId === item.id;

    return (
      <View style={styles.comment} key={item.id}>
        <UserAvatar user={item.user} size={36} />
        <View style={styles.commentContent}>
          <View style={styles.commentHeader}>
            <View style={styles.commentUserInfo}>
              <Text
                style={[styles.commentAuthor, { color: theme.colors.text }]}
              >
                {item.user.name}
              </Text>
              {item.user.isVerified && (
                <Ionicons
                  name="checkmark-circle"
                  size={12}
                  color={theme.colors.primary}
                />
              )}
            </View>
            <View style={styles.commentHeaderActions}>
              <TimeAgo date={item.createdAt} />
              {isOwner && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteComment(item)}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <ActivityIndicator
                      size="small"
                      color={theme.colors.error}
                    />
                  ) : (
                    <Ionicons
                      name="trash-outline"
                      size={14}
                      color={theme.colors.error}
                    />
                  )}
                </TouchableOpacity>
              )}
              {!isOwner && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleReportComment(item)}
                >
                  <Ionicons
                    name="flag-outline"
                    size={14}
                    color={theme.colors.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
          <Text style={[styles.commentText, { color: theme.colors.text }]}>
            {item.content}
          </Text>
          <View style={styles.commentActions}>
            <TouchableOpacity
              style={styles.commentAction}
              onPress={() => setReplyingTo(item.id)}
            >
              <Ionicons
                name="return-up-forward"
                size={14}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.commentActionText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Reply
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.commentAction}
              onPress={() => handleLikeComment(item)}
              disabled={isLiking}
            >
              {isLiking ? (
                <ActivityIndicator size="small" color={theme.colors.error} />
              ) : (
                <Ionicons
                  name={
                    item.likes.includes(user?.uid ?? '')
                      ? 'heart'
                      : 'heart-outline'
                  }
                  size={14}
                  color={
                    item.likes.includes(user?.uid ?? '')
                      ? theme.colors.error
                      : theme.colors.textSecondary
                  }
                />
              )}
              <Text
                style={[
                  styles.commentActionText,
                  {
                    color: item.likes.includes(user?.uid ?? '')
                      ? theme.colors.error
                      : theme.colors.textSecondary,
                  },
                ]}
              >
                {item.likes.length}
              </Text>
            </TouchableOpacity>
            {!isOwner && (
              <TouchableOpacity
                style={styles.commentAction}
                onPress={() => handleBlockCommentUser(item)}
              >
                <Ionicons
                  name="ban-outline"
                  size={14}
                  color={theme.colors.error}
                />
                <Text
                  style={[
                    styles.commentActionText,
                    { color: theme.colors.error },
                  ]}
                >
                  Block
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {item.replies && item.replies.length > 0 && (
            <View style={styles.replies}>
              {item.replies.map((reply) => {
                const isReplyOwner = reply.userId === user?.uid;
                const isReplyLiking = likingCommentId === reply.id;
                const isReplyDeleting = deletingCommentId === reply.id;

                return (
                  <View key={reply.id} style={styles.reply}>
                    <UserAvatar user={reply.user} size={28} />
                    <View style={styles.replyContent}>
                      <View style={styles.commentHeader}>
                        <View style={styles.commentUserInfo}>
                          <Text
                            style={[
                              styles.commentAuthor,
                              { color: theme.colors.text },
                            ]}
                          >
                            {reply.user.name}
                          </Text>
                          {reply.user.isVerified && (
                            <Ionicons
                              name="checkmark-circle"
                              size={10}
                              color={theme.colors.primary}
                            />
                          )}
                        </View>
                        <View style={styles.commentHeaderActions}>
                          <TimeAgo date={reply.createdAt} />
                          {isReplyOwner && (
                            <TouchableOpacity
                              style={styles.deleteButton}
                              onPress={() => handleDeleteComment(reply)}
                              disabled={isReplyDeleting}
                            >
                              {isReplyDeleting ? (
                                <ActivityIndicator
                                  size="small"
                                  color={theme.colors.error}
                                />
                              ) : (
                                <Ionicons
                                  name="trash-outline"
                                  size={12}
                                  color={theme.colors.error}
                                />
                              )}
                            </TouchableOpacity>
                          )}
                          {!isReplyOwner && (
                            <TouchableOpacity
                              style={styles.deleteButton}
                              onPress={() => handleReportComment(reply)}
                            >
                              <Ionicons
                                name="flag-outline"
                                size={12}
                                color={theme.colors.textSecondary}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.commentText,
                          { color: theme.colors.text },
                        ]}
                      >
                        {reply.content}
                      </Text>
                      <View style={styles.commentActions}>
                        <TouchableOpacity
                          style={styles.commentAction}
                          onPress={() => handleLikeComment(reply)}
                          disabled={isReplyLiking}
                        >
                          {isReplyLiking ? (
                            <ActivityIndicator
                              size="small"
                              color={theme.colors.error}
                            />
                          ) : (
                            <Ionicons
                              name={
                                reply.likes.includes(user?.uid ?? '')
                                  ? 'heart'
                                  : 'heart-outline'
                              }
                              size={12}
                              color={
                                reply.likes.includes(user?.uid ?? '')
                                  ? theme.colors.error
                                  : theme.colors.textSecondary
                              }
                            />
                          )}
                          <Text
                            style={[
                              styles.commentActionText,
                              {
                                color: reply.likes.includes(user?.uid ?? '')
                                  ? theme.colors.error
                                  : theme.colors.textSecondary,
                              },
                            ]}
                          >
                            {reply.likes.length}
                          </Text>
                        </TouchableOpacity>
                        {!isReplyOwner && (
                          <TouchableOpacity
                            style={styles.commentAction}
                            onPress={() => handleBlockCommentUser(reply)}
                          >
                            <Ionicons
                              name="ban-outline"
                              size={12}
                              color={theme.colors.error}
                            />
                            <Text
                              style={[
                                styles.commentActionText,
                                { color: theme.colors.error },
                              ]}
                            >
                              Block
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Comments
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
        </Text>
      </View>

      <View style={styles.commentsList}>
        {comments.length === 0 ? (
          <View style={styles.noComments}>
            <Ionicons
              name="chatbubble-outline"
              size={60}
              color={theme.colors.textSecondary + '80'}
            />
            <Text
              style={[
                styles.noCommentsText,
                { color: theme.colors.textSecondary },
              ]}
            >
              No comments yet
            </Text>
            <Text
              style={[
                styles.noCommentsSubtext,
                { color: theme.colors.textSecondary },
              ]}
            >
              Start the conversation
            </Text>
          </View>
        ) : (
          comments.map((item) => renderComment({ item }))
        )}
      </View>

      <GlassCard variant="elevated" style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          {replyingTo && (
            <View style={styles.replyingTo}>
              <View style={styles.replyingInfo}>
                <Ionicons
                  name="return-up-forward"
                  size={12}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    styles.replyingText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Replying to{' '}
                  {comments.find((c) => c.id === replyingTo)?.user.name}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setReplyingTo(null)}>
                <Ionicons
                  name="close"
                  size={14}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderColor: theme.colors.textTertiary,
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                },
              ]}
              placeholder="Add a comment..."
              placeholderTextColor={theme.colors.textSecondary}
              value={commentText}
              onChangeText={setCommentText}
              multiline
              maxLength={500}
              editable={!creatingComment}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                {
                  backgroundColor:
                    commentText.trim() && !creatingComment
                      ? theme.colors.primary
                      : theme.colors.textSecondary + '40',
                },
              ]}
              onPress={handleSubmitComment}
              disabled={!commentText.trim() || creatingComment}
            >
              {creatingComment ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="send" size={16} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  commentsList: {
    paddingBottom: 12,
  },
  comment: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  commentUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentAuthor: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
  commentText: {
    fontSize: 15,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 6,
  },
  commentActionText: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
  },
  deleteButton: {
    padding: 4,
  },
  replies: {
    marginTop: 16,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255, 255, 255, 0.1)',
    gap: 16,
  },
  reply: {
    flexDirection: 'row',
    gap: 10,
  },
  replyContent: {
    flex: 1,
  },
  noComments: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noCommentsText: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginTop: 16,
  },
  noCommentsSubtext: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginTop: 4,
  },
  inputContainer: {
    padding: 16,
  },
  inputWrapper: {
    gap: 8,
  },
  replyingTo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  replyingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  replyingText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    fontSize: 15,
    fontFamily: 'Fredoka_400Regular',
    borderWidth: 1,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
