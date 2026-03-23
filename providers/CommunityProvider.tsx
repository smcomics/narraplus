import { firestore } from '@/firebase';
import {
  Comment,
  CreateCommentData,
  CreatePostData,
  LikePostData,
  Post,
  ReportContentData,
} from '@/types/community.types';
import { containsObjectionableContent } from '@/utils/communityModeration';
import { getRandomAvatar } from '@/utils/helper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from './AuthProvider';
import { useToast } from './ToastProvider';

interface CommunityContextType {
  posts: Post[];
  loading: boolean;
  createPost: (data: CreatePostData) => Promise<void>;
  updatePost: (postId: string, content: string) => Promise<void>;
  likePost: (data: LikePostData) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  createComment: (data: CreateCommentData) => Promise<void>;
  replyComment: (data: CreateCommentData) => Promise<void>;
  listCommentsByPostId: (postId: string) => Promise<Comment[]>;
  likeComment: (comment: Comment) => Promise<void>;
  deleteComment: (postId: string, comment: Comment) => Promise<void>;
  reportContent: (data: ReportContentData) => Promise<void>;
  blockUser: (targetUserId: string, sourcePostId?: string) => Promise<void>;
}

const CommunityContext = createContext<CommunityContextType | undefined>(
  undefined,
);

const POST_TABLE = 'posts';
const COMMENT_TABLE = 'postComments';
const REPORT_TABLE = 'moderationReports';
const BLOCK_TABLE = 'moderationBlocks';
const BLOCKED_USERS_KEY = 'blocked_community_users_v1';

export const CommunityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadBlockedUsers = async () => {
      try {
        const raw = await AsyncStorage.getItem(BLOCKED_USERS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setBlockedUserIds(parsed.filter((id) => typeof id === 'string'));
        }
      } catch (error) {
        console.error('Failed to load blocked users', error);
      }
    };

    loadBlockedUsers();
  }, []);

  // Subscribe to latest posts
  const subscribeLatestPost = useCallback(() => {
    setLoading(true); // show loading before fetching

    const q = query(
      collection(firestore, POST_TABLE),
      orderBy('createdAt', 'desc'),
      limit(10),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const contents = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }) as Post)
          .filter((post) => !blockedUserIds.includes(post.userId));
        setPosts(contents);
        setLoading(false); // hide loading once data is received
      },
      (error) => {
        console.error('Snapshot error:', error);
        setLoading(false); // hide loader even if error occurs
      },
    );
  }, [blockedUserIds]);

  useEffect(() => {
    const unsubscribe = subscribeLatestPost();
    return () => unsubscribe();
  }, [subscribeLatestPost]);

  const reportContent = useCallback(
    async (data: ReportContentData) => {
      if (!user) return;

      try {
        await addDoc(collection(firestore, REPORT_TABLE), {
          ...data,
          reporterUserId: user.uid,
          status: 'pending',
          mustReviewWithinHours: 24,
          createdAt: new Date(),
          reviewByAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        showToast('Report submitted. We review within 24 hours.', 'success');
      } catch (error) {
        console.error('Failed to submit report', error);
        showToast('Failed to submit report', 'error');
      }
    },
    [user, showToast],
  );

  const blockUser = useCallback(
    async (targetUserId: string, sourcePostId?: string) => {
      if (!user || !targetUserId || targetUserId === user.uid) return;

      const nextBlocked = Array.from(
        new Set([...blockedUserIds, targetUserId]),
      );

      setBlockedUserIds(nextBlocked);
      setPosts((prev) => prev.filter((post) => post.userId !== targetUserId));

      try {
        await AsyncStorage.setItem(
          BLOCKED_USERS_KEY,
          JSON.stringify(nextBlocked),
        );
      } catch (storageError) {
        console.error('Failed to persist blocked users', storageError);
      }

      try {
        await addDoc(collection(firestore, BLOCK_TABLE), {
          blockerUserId: user.uid,
          blockedUserId: targetUserId,
          sourcePostId: sourcePostId || null,
          actionRequested: 'remove_content_and_eject_user',
          status: 'pending',
          mustReviewWithinHours: 24,
          createdAt: new Date(),
          reviewByAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        await addDoc(collection(firestore, REPORT_TABLE), {
          targetType: 'user',
          targetId: targetUserId,
          postId: sourcePostId || null,
          ownerUserId: targetUserId,
          reason: 'Blocked for abusive behavior from in-app block action',
          reporterUserId: user.uid,
          status: 'pending',
          mustReviewWithinHours: 24,
          createdAt: new Date(),
          reviewByAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        showToast('User blocked and reported to moderation.', 'success');
      } catch (error) {
        console.error('Failed to notify moderation on block', error);
        showToast('User blocked locally, but report upload failed.', 'error');
      }
    },
    [blockedUserIds, showToast, user],
  );

  // ----------------- CREATE POST -----------------
  const createPost = async (data: CreatePostData) => {
    if (!user) return;

    if (containsObjectionableContent(data.content)) {
      showToast('Post violates community safety terms.', 'error');
      return;
    }

    try {
      const postColl = collection(firestore, POST_TABLE);
      const newDocRef = doc(postColl);

      const newPost: Post = {
        id: newDocRef.id,
        userId: user.uid,
        author: {
          id: user.uid,
          name: user.displayName || 'Anonymous',
          avatar: user.photoURL || getRandomAvatar(user.uid),
        },
        ...data,
        likes: [],
        totalComments: 0,
        shares: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(newDocRef, newPost);
      showToast('Post created successfully!', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to create post', 'error');
    }
  };

  const updatePost = useCallback(
    async (postId: string, content: string) => {
      if (containsObjectionableContent(content)) {
        showToast('Post violates community safety terms.', 'error');
        return;
      }

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, content, updatedAt: new Date() }
            : post,
        ),
      );

      // Here you would typically make an API call to update the post on your backend
      // await api.updatePost(postId, content);
    },
    [showToast],
  );

  // ----------------- LIKE POST -----------------
  const likePost = async (data: LikePostData) => {
    if (!user) return;

    try {
      const postRef = doc(firestore, POST_TABLE, data.postId);
      const post = posts.find((p) => p.id === data.postId);
      const isLiked = post?.likes.includes(data.userId);

      await updateDoc(postRef, {
        likes: isLiked ? arrayRemove(data.userId) : arrayUnion(data.userId),
      });
    } catch (error) {
      console.error(error);
      showToast('Failed to like post', 'error');
    }
  };

  // ----------------- DELETE POST -----------------
  const deletePost = async (postId: string) => {
    if (!user) return;

    try {
      const postRef = doc(firestore, POST_TABLE, postId);
      await deleteDoc(postRef);

      // Also delete all comments for that post
      const commentsQuery = query(
        collection(firestore, COMMENT_TABLE),
        where('postId', '==', postId),
      );
      const snapshot = await getDocs(commentsQuery);
      const deletions = snapshot.docs.map((d) => deleteDoc(d.ref));
      await Promise.all(deletions);

      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast('Post deleted', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to delete post', 'error');
    }
  };

  // ----------------- CREATE COMMENT -----------------
  const createComment = async (data: CreateCommentData) => {
    if (!user) return;

    if (containsObjectionableContent(data.content)) {
      showToast('Comment violates community safety terms.', 'error');
      return;
    }

    setLoading(true);

    try {
      const commentColl = collection(firestore, COMMENT_TABLE);
      const newComment: Comment = {
        id: Date.now().toString(),
        userId: user.uid,
        user: {
          id: user.uid,
          name: user.displayName || 'Anonymous',
          avatar: user.photoURL || getRandomAvatar(user.uid),
        },
        content: data.content,
        postId: data.postId,
        likes: [],
        createdAt: new Date(),
      };

      await addDoc(commentColl, newComment);

      const postRef = doc(firestore, POST_TABLE, data.postId);
      await updateDoc(postRef, { totalComments: increment(1) });

      showToast('Comment added!', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to add comment', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ----------------- REPLY TO COMMENT -----------------
  const replyComment = async (data: CreateCommentData) => {
    if (!user) return;

    if (containsObjectionableContent(data.content)) {
      showToast('Reply violates community safety terms.', 'error');
      return;
    }

    setLoading(true);

    const { postId, content, parentCommentId } = data;

    if (!parentCommentId) return;

    try {
      const commentColl = collection(
        firestore,
        COMMENT_TABLE,
        parentCommentId,
        'replies',
      );
      const newReply: Comment = {
        id: Date.now().toString(),
        userId: user.uid,
        user: {
          id: user.uid,
          name: user.displayName || 'Anonymous',
          avatar: user.photoURL || getRandomAvatar(user.uid),
        },
        content,
        postId,
        likes: [],
        createdAt: new Date(),
      };

      await addDoc(commentColl, newReply);

      const postRef = doc(firestore, POST_TABLE, postId);
      await updateDoc(postRef, { totalComments: increment(1) });

      showToast('Reply added!', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to reply', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ----------------- LIST COMMENTS -----------------
  const listCommentsByPostId = async (
    postId: string,
    repliesLimit = 5,
  ): Promise<Comment[]> => {
    try {
      const commentsQ = query(
        collection(firestore, COMMENT_TABLE),
        where('postId', '==', postId),
        orderBy('createdAt', 'asc'),
      );

      const snapshot = await getDocs(commentsQ);
      const topLevelComments = snapshot.docs
        .map((d) => {
          const data = d.data() as Comment;
          return {
            ...data,
            id: d.id,
          } as Comment;
        })
        .filter((comment) => !blockedUserIds.includes(comment.userId));

      const commentsWithReplies = await Promise.all(
        topLevelComments.map(async (comment) => {
          try {
            const repliesColl = collection(
              firestore,
              COMMENT_TABLE,
              comment.id,
              'replies',
            );
            const repliesQ = query(
              repliesColl,
              orderBy('createdAt', 'asc'),
              limit(repliesLimit),
            );
            const repliesSnap = await getDocs(repliesQ);
            const replies = repliesSnap.docs
              .map((rd) => {
                const rdata = rd.data() as Comment;
                return {
                  ...rdata,
                  id: rd.id,
                } as Comment;
              })
              .filter((reply) => !blockedUserIds.includes(reply.userId));

            return {
              ...comment,
              replies,
            } as Comment & { replies: Comment[] };
          } catch (err) {
            console.error(
              `Failed to load replies for comment ${comment.id}:`,
              err,
            );
            return {
              ...comment,
              replies: [],
            };
          }
        }),
      );

      return commentsWithReplies;
    } catch (error: any) {
      console.error('Error fetching comments with replies:', error);
      throw error;
    }
  };

  // ----------------- LIKE COMMENT -----------------
  const likeComment = async (comment: Comment) => {
    if (!user) return;

    try {
      const commentRef = doc(firestore, COMMENT_TABLE, comment.id);
      const isLiked = comment.likes.includes(user.uid);

      await updateDoc(commentRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid),
      });
    } catch (error) {
      console.error(error);
      showToast('Failed to like comment', 'error');
    }
  };

  // ----------------- DELETE COMMENT -----------------
  const deleteComment = async (postId: string, comment: Comment) => {
    if (!user) return;

    try {
      // ✅ Delete the comment itself
      const commentRef = doc(firestore, COMMENT_TABLE, comment.id);
      await deleteDoc(commentRef);

      // ✅ Delete all replies under this comment
      const repliesQuery = query(
        collection(firestore, COMMENT_TABLE),
        where('postId', '==', postId),
        where('replyTo', '==', comment.id),
      );
      const repliesSnapshot = await getDocs(repliesQuery);

      const batch = writeBatch(firestore);
      repliesSnapshot.forEach((replyDoc) => batch.delete(replyDoc.ref));
      await batch.commit();

      // ✅ Decrease comment count on post
      const postRef = doc(firestore, POST_TABLE, postId);
      await updateDoc(postRef, { totalComments: increment(-1) });

      showToast('Comment deleted', 'success');
    } catch (error) {
      console.error('Error deleting comment:', error);
      showToast('Failed to delete comment', 'error');
    }
  };

  return (
    <CommunityContext.Provider
      value={{
        posts,
        loading,
        createPost,
        updatePost,
        likePost,
        deletePost,
        createComment,
        replyComment,
        listCommentsByPostId,
        likeComment,
        deleteComment,
        reportContent,
        blockUser,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
};

export const useCommunity = () => {
  const context = useContext(CommunityContext);
  if (context === undefined) {
    throw new Error('useCommunity must be used within a CommunityProvider');
  }
  return context;
};
