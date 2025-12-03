import { firestore } from '@/firebase';
import { Collection, Content, ContentProgress } from '@/types/content.type';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  QueryDocumentSnapshot,
  startAfter,
  where,
} from 'firebase/firestore';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from './AuthProvider';
import { useCategory } from './CategoryProvider';

const CONTENTS_TABLE = 'contents';
const COLLECTIONS_TABLE = 'collections';
const USERS_TABLE = 'users';
const CONTENT_PROGRESS_TABLE = 'contentProgress';

interface ContentContextType {
  latestContents: Content[];
  topContents: Content[];
  collections: Collection[];
  featuredContent: Content | null;
  allContents: Content[];
  inProgress: ContentProgress[];
  refreshing: boolean;
  hasMoreContents: boolean;
  loading: {
    latest: boolean;
    top: boolean;
    collections: boolean;
    featured: boolean;
    inProgress: boolean;
    allContents: boolean;
    moreContents: boolean;
  };
  fetchContentsByCollection: (collectionId: string) => Promise<Content[]>;
  fetchContentById: (contentId: string) => Promise<Content | null>;
  fetchCollectionById: (collectionId: string) => Promise<Collection | null>;
  fetchMoreContents: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

interface ContentProviderProps {
  children: ReactNode;
}

const CONTENTS_BATCH_SIZE = 12;

export const ContentProvider: React.FC<ContentProviderProps> = ({
  children,
}) => {
  const [latestContents, setLatestContents] = useState<Content[]>([]);
  const [topContents, setTopContents] = useState<Content[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [featuredContent, setFeaturedContent] = useState<Content | null>(null);
  const [inProgress, setInProgress] = useState<ContentProgress[]>([]);
  const [allContents, setAllContents] = useState<Content[]>([]);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot | null>(
    null
  );
  const [hasMoreContents, setHasMoreContents] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const { selectedCategory } = useCategory();

  const [loading, setLoading] = useState({
    latest: true,
    top: true,
    collections: true,
    featured: true,
    inProgress: true,
    allContents: true,
    moreContents: false,
  });

  const subscribeLatestContents = () => {
    const q = query(
      collection(firestore, CONTENTS_TABLE),
      where('status', '==', 'published'),
      where('categoryId', '==', selectedCategory?.id),
      orderBy('uploadedAt', 'desc'),
      limit(10)
    );
    return onSnapshot(q, (snapshot) => {
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Content)
      );
      setLatestContents(contents);
      if (contents.length > 0) setFeaturedContent(contents[0]);
      setLoading((prev) => ({ ...prev, latest: false, featured: false }));
    });
  };

  const subscribeTopContents = () => {
    const q = query(
      collection(firestore, CONTENTS_TABLE),
      where('status', '==', 'published'),
      where('categoryId', '==', selectedCategory?.id),
      orderBy('totalViews', 'desc'),
      limit(10)
    );
    return onSnapshot(q, (snapshot) => {
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Content)
      );
      setTopContents(contents);
      setLoading((prev) => ({ ...prev, top: false }));
    });
  };

  const subscribeCollections = () => {
    if (!selectedCategory?.id) return;

    const q = query(
      collection(firestore, COLLECTIONS_TABLE),
      where('type', '==', selectedCategory.id)
    );

    return onSnapshot(q, (snapshot) => {
      const cols = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Collection)
      );
      setCollections(cols);
      setLoading((prev) => ({ ...prev, collections: false }));
    });
  };

  const subscribeInProgress = () => {
    if (!user?.uid || !selectedCategory?.id) return;

    const progressRef = collection(
      firestore,
      USERS_TABLE,
      user.uid,
      CONTENT_PROGRESS_TABLE
    );

    const categoryPrefix = selectedCategory.id;

    const q = query(
      progressRef,
      where('status', '==', 'in_progress'),
      where('__name__', '>=', categoryPrefix),
      where('__name__', '<', categoryPrefix + '\uf8ff')
    );

    return onSnapshot(q, async (snapshot) => {
      try {
        const progressPromises = snapshot.docs.map(async (progressDoc) => {
          const contentRef = doc(firestore, CONTENTS_TABLE, progressDoc.id);
          const contentSnap = await getDoc(contentRef);

          if (contentSnap.exists()) {
            return {
              id: progressDoc.id,
              ...progressDoc.data(),
              content: { id: contentSnap.id, ...contentSnap.data() } as Content,
            };
          }
          return null;
        });

        const progressDocs = await Promise.all(progressPromises);
        const validProgressDocs = progressDocs.filter(Boolean);

        setInProgress(validProgressDocs as any);
        setLoading((prev) => ({ ...prev, inProgress: false }));
      } catch (error) {
        console.error('Error processing content progress:', error);
        setLoading((prev) => ({ ...prev, inProgress: false }));
      }
    });
  };

  const fetchInitialContents = async () => {
    try {
      setLoading((prev) => ({ ...prev, allContents: true }));
      const q = query(
        collection(firestore, CONTENTS_TABLE),
        where('categoryId', '==', selectedCategory?.id),
        orderBy('uploadedAt', 'desc'),
        limit(CONTENTS_BATCH_SIZE)
      );
      const snapshot = await getDocs(q);
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Content)
      );

      setAllContents(contents);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMoreContents(contents.length === CONTENTS_BATCH_SIZE);
    } catch (error) {
      console.error('Error fetching initial contents:', error);
    } finally {
      setLoading((prev) => ({ ...prev, allContents: false }));
    }
  };

  const fetchMoreContents = async () => {
    if (!lastVisible || loading.moreContents || !hasMoreContents) return;

    try {
      setLoading((prev) => ({ ...prev, moreContents: true }));
      const q = query(
        collection(firestore, CONTENTS_TABLE),
        orderBy('uploadedAt', 'desc'),
        startAfter(lastVisible),
        limit(CONTENTS_BATCH_SIZE)
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setHasMoreContents(false);
        return;
      }

      const newContents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Content)
      );

      setAllContents((prev) => [...prev, ...newContents]);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMoreContents(newContents.length === CONTENTS_BATCH_SIZE);
    } catch (error) {
      console.error('Error fetching more contents:', error);
    } finally {
      setLoading((prev) => ({ ...prev, moreContents: false }));
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    try {
      setAllContents([]);
      setLastVisible(null);
      setHasMoreContents(true);
      await fetchInitialContents();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const fetchCollectionById = async (collectionId: string) => {
    try {
      const docRef = doc(firestore, COLLECTIONS_TABLE, collectionId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists()
        ? ({ id: docSnap.id, ...docSnap.data() } as Collection)
        : null;
    } catch (error) {
      console.error('Error fetching collection:', error);
      return null;
    }
  };

  const fetchContentsByCollection = async (
    collectionId: string
  ): Promise<Content[]> => {
    try {
      const collectionQuery = query(
        collection(firestore, CONTENTS_TABLE),
        where('collectionId', '==', collectionId),
        orderBy('collectionNum', 'asc')
      );
      const snapshot = await getDocs(collectionQuery);
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Content)
      );
    } catch (error) {
      console.error('Error fetching collection contents:', error);
      return [];
    }
  };

  const fetchContentById = async (
    contentId: string
  ): Promise<Content | null> => {
    try {
      const docRef = doc(firestore, CONTENTS_TABLE, contentId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists()
        ? ({ id: docSnap.id, ...docSnap.data() } as Content)
        : null;
    } catch (error) {
      console.error('Error fetching content:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubLatest = subscribeLatestContents();
    const unsubTop = subscribeTopContents();
    const unsubCollections = subscribeCollections();
    const unsubInProgress = subscribeInProgress();

    fetchInitialContents();

    return () => {
      unsubLatest();
      unsubTop();
      unsubCollections?.();
      unsubInProgress?.();
    };
  }, []);

  return (
    <ContentContext.Provider
      value={{
        latestContents,
        topContents,
        collections,
        featuredContent,
        inProgress,
        allContents,
        loading: {
          ...loading,
          allContents: loading.allContents,
          moreContents: loading.moreContents,
        },
        refreshing,
        hasMoreContents,
        fetchContentsByCollection,
        fetchContentById,
        fetchCollectionById,
        fetchMoreContents,
        refreshData,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (context === undefined) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
