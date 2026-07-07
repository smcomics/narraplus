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
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  QueryDocumentSnapshot,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthProvider';
import { useToast } from './ToastProvider';

interface CommunityContextType {
  posts: Post[];
  loading: boolean;
  loadingMorePosts: boolean;
  hasMorePosts: boolean;
  fetchPostById: (postId: string) => Promise<Post | null>;
  fetchMorePosts: () => Promise<void>;
  refreshPosts: () => Promise<void>;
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
const POSTS_PAGE_SIZE = 10;

const mapPostDoc = (postDoc: QueryDocumentSnapshot) =>
  ({
    id: postDoc.id,
    ...postDoc.data(),
  }) as Post;

const mergePostsById = (primary: Post[], secondary: Post[]) => {
  const seen = new Set(primary.map((post) => post.id));
  return [...primary, ...secondary.filter((post) => !seen.has(post.id))];
};

const getCommentDocRef = (comment: Comment) =>
  comment.parentCommentId
    ? doc(
        firestore,
        COMMENT_TABLE,
        comment.parentCommentId,
        'replies',
        comment.id,
      )
    : doc(firestore, COMMENT_TABLE, comment.id);

export const CommunityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const latestPostsCursorRef = useRef<QueryDocumentSnapshot | null>(null);
  const olderPostsCursorRef = useRef<QueryDocumentSnapshot | null>(null);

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

  const loadPostsPage = useCallback(
    async (cursor?: QueryDocumentSnapshot | null) => {
      const postsQuery = cursor
        ? query(
            collection(firestore, POST_TABLE),
            orderBy('createdAt', 'desc'),
            startAfter(cursor),
            limit(POSTS_PAGE_SIZE),
          )
        : query(
            collection(firestore, POST_TABLE),
            orderBy('createdAt', 'desc'),
            limit(POSTS_PAGE_SIZE),
          );

      const snapshot = await getDocs(postsQuery);
      const nextPosts = snapshot.docs
        .map(mapPostDoc)
        .filter((post) => !blockedUserIds.includes(post.userId));

      const lastDoc = snapshot.docs[snapshot.docs.length - 1] ?? cursor ?? null;
      if (cursor) {
        olderPostsCursorRef.current = lastDoc;
      } else {
        latestPostsCursorRef.current = lastDoc;
        olderPostsCursorRef.current = lastDoc;
      }
      setHasMorePosts(snapshot.docs.length === POSTS_PAGE_SIZE);

      return nextPosts;
    },
    [blockedUserIds],
  );

  const subscribeLatestPost = useCallback(() => {
    setLoading(true);

    const q = query(
      collection(firestore, POST_TABLE),
      orderBy('createdAt', 'desc'),
      limit(POSTS_PAGE_SIZE),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const hadOlderCursor = Boolean(olderPostsCursorRef.current);
        const contents = snapshot.docs
          .map(mapPostDoc)
          .filter((post) => !blockedUserIds.includes(post.userId));
        latestPostsCursorRef.current =
          snapshot.docs[snapshot.docs.length - 1] ?? null;
        if (!olderPostsCursorRef.current) {
          olderPostsCursorRef.current = latestPostsCursorRef.current;
        }
        if (!hadOlderCursor) {
          setHasMorePosts(snapshot.docs.length === POSTS_PAGE_SIZE);
        }
        setPosts((prev) => mergePostsById(contents, prev));
        setLoading(false);
      },
      (error) => {
        console.error('Snapshot error:', error);
        setLoading(false);
      },
    );
  }, [blockedUserIds]);

  useEffect(() => {
    const unsubscribe = subscribeLatestPost();
    return () => unsubscribe();
  }, [subscribeLatestPost]);

  const refreshPosts = useCallback(async () => {
    setLoading(true);

    try {
      const latestPosts = await loadPostsPage(null);
      setPosts(latestPosts);
    } catch (error) {
      console.error('Failed to refresh posts', error);
    } finally {
      setLoading(false);
    }
  }, [loadPostsPage]);

  const fetchMorePosts = useCallback(async () => {
    if (
      loading ||
      loadingMorePosts ||
      !hasMorePosts ||
      !olderPostsCursorRef.current
    ) {
      return;
    }

    setLoadingMorePosts(true);

    try {
      const olderPosts = await loadPostsPage(olderPostsCursorRef.current);
      setPosts((prev) => mergePostsById(prev, olderPosts));
    } catch (error) {
      console.error('Failed to fetch more posts', error);
    } finally {
      setLoadingMorePosts(false);
    }
  }, [hasMorePosts, loadPostsPage, loading, loadingMorePosts]);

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

  const fetchPostById = useCallback(
    async (postId: string): Promise<Post | null> => {
      try {
        const postRef = doc(firestore, POST_TABLE, postId);
        const postSnap = await getDoc(postRef);

        if (!postSnap.exists()) {
          return null;
        }

        const data = { id: postSnap.id, ...postSnap.data() } as Post;
        if (blockedUserIds.includes(data.userId)) {
          return null;
        }

        return data;
      } catch (error) {
        console.error('Failed to fetch post by id', error);
        return null;
      }
    },
    [blockedUserIds],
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
  const createPost = useCallback(
    async (data: CreatePostData) => {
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
    },
    [showToast, user],
  );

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
  const likePost = useCallback(
    async (data: LikePostData) => {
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
    },
    [posts, showToast, user],
  );

  // ----------------- DELETE POST -----------------
  const deletePost = useCallback(
    async (postId: string) => {
      if (!user) return;

      try {
        const postRef = doc(firestore, POST_TABLE, postId);
        await deleteDoc(postRef);

        const commentsQuery = query(
          collection(firestore, COMMENT_TABLE),
          where('postId', '==', postId),
        );
        const snapshot = await getDocs(commentsQuery);
        const deletions = snapshot.docs.map(async (commentDoc) => {
          const repliesSnapshot = await getDocs(
            collection(firestore, COMMENT_TABLE, commentDoc.id, 'replies'),
          );
          await Promise.all(
            repliesSnapshot.docs.map((replyDoc) => deleteDoc(replyDoc.ref)),
          );
          await deleteDoc(commentDoc.ref);
        });
        await Promise.all(deletions);

        setPosts((prev) => prev.filter((p) => p.id !== postId));
        showToast('Post deleted', 'success');
      } catch (error) {
        console.error(error);
        showToast('Failed to delete post', 'error');
      }
    },
    [showToast, user],
  );

  // ----------------- CREATE COMMENT -----------------
  const createComment = useCallback(
    async (data: CreateCommentData) => {
      if (!user) return;

      if (containsObjectionableContent(data.content)) {
        showToast('Comment violates community safety terms.', 'error');
        return;
      }

      try {
        const commentColl = collection(firestore, COMMENT_TABLE);
        const newCommentRef = doc(commentColl);
        const newComment: Comment = {
          id: newCommentRef.id,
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

        await setDoc(newCommentRef, newComment);

        const postRef = doc(firestore, POST_TABLE, data.postId);
        await updateDoc(postRef, { totalComments: increment(1) });

        showToast('Comment added!', 'success');
      } catch (error) {
        console.error(error);
        showToast('Failed to add comment', 'error');
      }
    },
    [showToast, user],
  );

  // ----------------- REPLY TO COMMENT -----------------
  const replyComment = useCallback(
    async (data: CreateCommentData) => {
      if (!user) return;

      if (containsObjectionableContent(data.content)) {
        showToast('Reply violates community safety terms.', 'error');
        return;
      }

      const { postId, content, parentCommentId } = data;

      if (!parentCommentId) return;

      try {
        const commentColl = collection(
          firestore,
          COMMENT_TABLE,
          parentCommentId,
          'replies',
        );
        const newReplyRef = doc(commentColl);
        const newReply: Comment = {
          id: newReplyRef.id,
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
          parentCommentId,
        };

        await setDoc(newReplyRef, newReply);

        const postRef = doc(firestore, POST_TABLE, postId);
        await updateDoc(postRef, { totalComments: increment(1) });

        showToast('Reply added!', 'success');
      } catch (error) {
        console.error(error);
        showToast('Failed to reply', 'error');
      }
    },
    [showToast, user],
  );

  // ----------------- LIST COMMENTS -----------------
  const listCommentsByPostId = useCallback(
    async (postId: string, repliesLimit = 5): Promise<Comment[]> => {
      try {
        const commentsQ = query(
          collection(firestore, COMMENT_TABLE),
          where('postId', '==', postId),
          orderBy('createdAt', 'asc'),
        );

        const snapshot = await getDocs(commentsQ);
        const topLevelComments = snapshot.docs
          .map((d) => ({
            ...(d.data() as Comment),
            id: d.id,
          }))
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
                .map((rd) => ({
                  ...(rd.data() as Comment),
                  id: rd.id,
                  parentCommentId: comment.id,
                }))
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
    },
    [blockedUserIds],
  );

  // ----------------- LIKE COMMENT -----------------
  const likeComment = useCallback(
    async (comment: Comment) => {
      if (!user) return;

      try {
        const commentRef = getCommentDocRef(comment);
        const isLiked = comment.likes.includes(user.uid);

        await updateDoc(commentRef, {
          likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid),
        });
      } catch (error) {
        console.error(error);
        showToast('Failed to like comment', 'error');
      }
    },
    [showToast, user],
  );

  // ----------------- DELETE COMMENT -----------------
  const deleteComment = useCallback(
    async (postId: string, comment: Comment) => {
      if (!user) return;

      try {
        const commentRef = getCommentDocRef(comment);
        const batch = writeBatch(firestore);

        const repliesSnapshot = await getDocs(
          collection(firestore, COMMENT_TABLE, comment.id, 'replies'),
        );
        repliesSnapshot.forEach((replyDoc) => batch.delete(replyDoc.ref));

        batch.delete(commentRef);
        await batch.commit();

        const postRef = doc(firestore, POST_TABLE, postId);
        await updateDoc(postRef, { totalComments: increment(-1) });

        showToast('Comment deleted', 'success');
      } catch (error) {
        console.error('Error deleting comment:', error);
        showToast('Failed to delete comment', 'error');
      }
    },
    [showToast, user],
  );

  return (
    <CommunityContext.Provider
      value={{
        posts,
        loading,
        loadingMorePosts,
        hasMorePosts,
        fetchPostById,
        fetchMorePosts,
        refreshPosts,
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
