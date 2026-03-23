import { TimeAgo } from '@/components/TimeAgo';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAlert } from '@/hooks/useAlert';
import { useAuth } from '@/providers/AuthProvider';
import { useCommunity } from '@/providers/CommunityProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Comment, Post } from '@/types/community.types';
import {
  COMMUNITY_TERMS_ACCEPTED_KEY,
  COMMUNITY_TERMS_SUMMARY,
} from '@/utils/communityModeration';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { UserAvatar } from './UserAvatar';

interface CommentSectionProps {
  visible: boolean;
  post: Post;
  onClose: () => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  visible,
  post,
  onClose,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showAlert, alertState } = useAlert();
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
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const inputRef = useRef<TextInput>(null);

  if (!user) return null;

  const loadComments = useCallback(async () => {
    const response = await listCommentsByPostId(post.id);
    setComments(response || []);
  }, [post.id, listCommentsByPostId]);

  useEffect(() => {
    if (visible) {
      loadComments();
    }
  }, [visible]);

  useEffect(() => {
    const loadTermsAcceptance = async () => {
      try {
        const termsAccepted = await AsyncStorage.getItem(
          COMMUNITY_TERMS_ACCEPTED_KEY,
        );
        setAcceptedTerms(termsAccepted === 'true');
      } catch (error) {
        console.error('Failed to load terms acceptance', error);
      }
    };

    if (visible) {
      loadTermsAcceptance();
    }
  }, [visible]);

  // Optimistic comment creation
  const handleSubmitComment = useCallback(async () => {
    if (!commentText.trim() || !user) return;

    if (!acceptedTerms) {
      return;
    }

    const tempId = `temp-${Date.now()}`;
    const newComment: Comment = {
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
    };

    setCreatingComment(true);

    // Optimistic update
    if (replyingTo) {
      // Add as reply to parent comment
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === replyingTo
            ? { ...comment, replies: [...(comment.replies || []), newComment] }
            : comment,
        ),
      );
    } else {
      // Add as top-level comment
      setComments((prev) => [newComment, ...prev]);
    }

    setCommentText('');
    const replyToId = replyingTo;
    setReplyingTo(null);

    try {
      const payload = {
        postId: post.id,
        content: commentText,
      };

      if (replyToId) {
        await replyComment({
          ...payload,
          parentCommentId: replyToId,
        });
      } else {
        await createComment(payload);
      }

      // Refresh to get the real comment data
      loadComments();
    } catch (error) {
      console.error('Failed to create comment:', error);
      // Revert optimistic update on error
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
    user,
    post.id,
    replyingTo,
    createComment,
    replyComment,
    loadComments,
    acceptedTerms,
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
    loadComments();
  };

  // Optimistic like comment
  const handleLikeComment = async (comment: Comment) => {
    if (!user) return;

    const isLiked = comment.likes.includes(user.uid);
    const updatedLikes = isLiked
      ? comment.likes.filter((id) => id !== user.uid)
      : [...comment.likes, user.uid];

    // Optimistic update
    setComments((prev) => updateCommentLikes(prev, comment.id, updatedLikes));
    setLikingCommentId(comment.id);

    try {
      await likeComment(comment);
    } catch (error) {
      console.error('Failed to like comment:', error);
      // Revert optimistic update on error
      setComments((prev) =>
        updateCommentLikes(prev, comment.id, comment.likes),
      );
    } finally {
      setLikingCommentId(null);
    }
  };

  // Helper function to update comment likes
  const updateCommentLikes = (
    comments: Comment[],
    commentId: string,
    likes: string[],
  ): Comment[] => {
    return comments.map((comment) => {
      if (comment.id === commentId) {
        return { ...comment, likes };
      }
      // Check replies
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: comment.replies.map((reply) =>
            reply.id === commentId ? { ...reply, likes } : reply,
          ),
        };
      }
      return comment;
    });
  };

  // Handle delete comment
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

  // Optimistic delete comment
  const confirmDeleteComment = async (comment: Comment) => {
    if (!user) return;

    const commentId = comment.id;
    const isReply = comments.some((c) =>
      c.replies?.some((reply) => reply.id === commentId),
    );

    // Store the comment for potential rollback
    const commentToDelete = comment;

    // Optimistic update
    setComments((prev) => {
      if (isReply) {
        // Delete reply from parent comment
        return prev.map((parentComment) => ({
          ...parentComment,
          replies:
            parentComment.replies?.filter((reply) => reply.id !== commentId) ||
            [],
        }));
      } else {
        // Delete top-level comment
        return prev.filter((c) => c.id !== commentId);
      }
    });

    setDeletingCommentId(commentId);

    try {
      await deleteComment(post.id, comment);
      // No need to refresh since we already updated optimistically
    } catch (error) {
      console.error('Failed to delete comment:', error);
      // Revert optimistic update on error
      if (isReply) {
        setComments((prev) =>
          prev.map((parentComment) => {
            // Find which parent comment this reply belongs to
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

  const handleClose = () => {
    onClose();
    setCommentText('');
    setReplyingTo(null);
  };

  const handleTextChange = useCallback((text: string) => {
    setCommentText(text);
  }, []);

  const handleReplyCancel = useCallback(() => {
    setReplyingTo(null);
  }, []);

  const renderComment = useCallback(
    ({ item }: { item: Comment }) => {
      const isOwner = item.userId === user?.uid;
      const isLiking = likingCommentId === item.id;
      const isDeleting = deletingCommentId === item.id;

      return (
        <View style={styles.comment}>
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
                onPress={() => {
                  setReplyingTo(item.id);
                }}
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
                      item.likes.includes(user.uid) ? 'heart' : 'heart-outline'
                    }
                    size={14}
                    color={
                      item.likes.includes(user.uid)
                        ? theme.colors.error
                        : theme.colors.textSecondary
                    }
                  />
                )}
                <Text
                  style={[
                    styles.commentActionText,
                    {
                      color: item.likes.includes(user.uid)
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

            {/* Replies */}
            {item.replies && item.replies.length > 0 && (
              <View style={styles.replies}>
                {item.replies.map((reply) => {
                  const isReplyOwner = reply.userId === user.uid;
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
                                  reply.likes.includes(user.uid)
                                    ? 'heart'
                                    : 'heart-outline'
                                }
                                size={12}
                                color={
                                  reply.likes.includes(user.uid)
                                    ? theme.colors.error
                                    : theme.colors.textSecondary
                                }
                              />
                            )}
                            <Text
                              style={[
                                styles.commentActionText,
                                {
                                  color: reply.likes.includes(user.uid)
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
    },
    [theme, user, likingCommentId, deletingCommentId],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />

        <View
          style={[
            styles.panel,
            {
              backgroundColor: '#161616',
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.handle} />
            <View style={styles.headerContent}>
              <Text style={[styles.title, { color: theme.colors.text }]}>
                Comments
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.colors.textSecondary }]}
              >
                {comments.length}{' '}
                {comments.length === 1 ? 'comment' : 'comments'}
              </Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.commentsContainer}>
            <FlatList
              data={comments}
              renderItem={renderComment}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.commentsList}
              keyboardShouldPersistTaps="handled"
              removeClippedSubviews={false}
              ListEmptyComponent={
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
              }
            />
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
                  <TouchableOpacity onPress={handleReplyCancel}>
                    <Ionicons
                      name="close"
                      size={14}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              )}

              {!acceptedTerms && (
                <View style={styles.termsRow}>
                  <TouchableOpacity
                    style={styles.termsCheckbox}
                    onPress={async () => {
                      setAcceptedTerms(true);
                      await AsyncStorage.setItem(
                        COMMUNITY_TERMS_ACCEPTED_KEY,
                        'true',
                      );
                    }}
                  >
                    <Ionicons
                      name="square-outline"
                      size={18}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <Text
                    style={[
                      styles.termsText,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    I agree to Community Terms (EULA). No tolerance for abusive
                    or objectionable content.
                  </Text>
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
                  onChangeText={handleTextChange}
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
                  disabled={
                    !commentText.trim() || creatingComment || !acceptedTerms
                  }
                >
                  {creatingComment ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Ionicons name="send" size={16} color="white" />
                  )}
                </TouchableOpacity>
              </View>
              {!acceptedTerms && (
                <Text
                  style={[
                    styles.termsHint,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {COMMUNITY_TERMS_SUMMARY}
                </Text>
              )}
            </View>
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  panel: {
    height: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    paddingVertical: 10,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  closeButton: {
    padding: 4,
  },
  commentsContainer: {
    flex: 1,
  },
  commentsList: {
    padding: 20,
    paddingBottom: 100,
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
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
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputWrapper: {
    gap: 8,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  termsCheckbox: {
    paddingTop: 1,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Fredoka_400Regular',
  },
  termsHint: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Fredoka_400Regular',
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
