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
  where,
} from 'firebase/firestore';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthProvider';
import { useMode } from './ModeProvider';

const CONTENTS_TABLE = 'contents';
const COLLECTIONS_TABLE = 'collections';
const USERS_TABLE = 'users';
const CONTENT_PROGRESS_TABLE = 'contentProgress';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export interface FilterOptions {
  categoryId?: string | null;
  stat?: string | null;
  genres?: string[];
}

export interface ContentContextType {
  // 🔥 separated by mode
  latestReadingContents: Content[];
  latestWatchingContents: Content[];
  topReadingContents: Content[];
  topWatchingContents: Content[];
  collectionsReading: Collection[];
  collectionsWatching: Collection[];
  progressReading: ContentProgress[];
  progressWatching: ContentProgress[];

  featuredReading: Content | null;
  featuredWatching: Content | null;

  // current active values based on mode
  latestContents: Content[];
  topContents: Content[];
  collections: Collection[];
  featuredContent: Content | null;
  inProgress: ContentProgress[];

  // Search functionality
  searchResults: Content[];
  isSearching: boolean;
  searchError: string | null;

  loading: {
    reading: boolean;
    watching: boolean;
    search: boolean;
    filter: boolean;
  };

  fetchContentsByCollection: (collectionId: string) => Promise<Content[]>;
  fetchContentById: (
    contentId: string,
    forceRefresh?: boolean,
  ) => Promise<Content | null>;
  fetchCollectionById: (collectionId: string) => Promise<Collection | null>;
  fetchContentsByCategory: (categoryId: string) => Promise<Content[]>;
  fetchContentsByFilter: (filters: FilterOptions) => Promise<Content[]>;

  // Search methods
  searchContents: (query: string) => Promise<void>;
  clearSearchResults: () => void;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const { mode } = useMode();

  // 🔥 state for both modes
  const [latestReadingContents, setLatestReadingContents] = useState<Content[]>(
    [],
  );
  const [latestWatchingContents, setLatestWatchingContents] = useState<
    Content[]
  >([]);
  const [topReadingContents, setTopReadingContents] = useState<Content[]>([]);
  const [topWatchingContents, setTopWatchingContents] = useState<Content[]>([]);
  const [collectionsReading, setCollectionsReading] = useState<Collection[]>(
    [],
  );
  const [collectionsWatching, setCollectionsWatching] = useState<Collection[]>(
    [],
  );
  const [progressReading, setProgressReading] = useState<ContentProgress[]>([]);
  const [progressWatching, setProgressWatching] = useState<ContentProgress[]>(
    [],
  );

  const [featuredReading, setFeaturedReading] = useState<Content | null>(null);
  const [featuredWatching, setFeaturedWatching] = useState<Content | null>(
    null,
  );

  const [searchResults, setSearchResults] = useState<Content[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [loading, setLoading] = useState({
    reading: true,
    watching: true,
    search: false,
    filter: false,
  });

  const contentCacheRef = useRef<
    Map<string, { data: Content; timestamp: number }>
  >(new Map());
  const collectionCacheRef = useRef<
    Map<string, { data: Collection; timestamp: number }>
  >(new Map());
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRequestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const clearSearchResults = useCallback(() => {
    searchRequestIdRef.current += 1;
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }
    setSearchResults([]);
    setIsSearching(false);
    setSearchError(null);
  }, []);

  const searchContents = useCallback(
    async (search: string) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      if (!search.trim()) {
        clearSearchResults();
        return;
      }

      const requestId = ++searchRequestIdRef.current;

      searchTimeoutRef.current = setTimeout(async () => {
        setLoading((prev) => ({ ...prev, search: true }));
        setIsSearching(true);
        setSearchError(null);

        try {
          const searchQuery = search.toLowerCase().trim();

          const q1 = query(
            collection(firestore, CONTENTS_TABLE),
            where('status', '==', 'published'),
            where('title', '>=', searchQuery),
            where('title', '<=', searchQuery + '\uf8ff'),
            limit(20),
          );

          const q2 = query(
            collection(firestore, CONTENTS_TABLE),
            where('status', '==', 'published'),
            where('key', '>=', searchQuery),
            where('key', '<=', searchQuery + '\uf8ff'),
            limit(20),
          );

          const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

          if (
            !isMountedRef.current ||
            requestId !== searchRequestIdRef.current
          ) {
            return;
          }

          const results = new Map<string, Content>();

          snap1.docs.forEach((doc) => {
            const content = { id: doc.id, ...doc.data() } as Content;
            results.set(doc.id, content);
          });

          snap2.docs.forEach((doc) => {
            const content = { id: doc.id, ...doc.data() } as Content;
            results.set(doc.id, content);
          });

          setSearchResults(Array.from(results.values()));
        } catch (error: any) {
          if (
            !isMountedRef.current ||
            requestId !== searchRequestIdRef.current
          ) {
            return;
          }

          console.error('Search error:', error);
          setSearchError(error.message || 'Search failed');
          setSearchResults([]);
        } finally {
          if (
            !isMountedRef.current ||
            requestId !== searchRequestIdRef.current
          ) {
            return;
          }
          setLoading((prev) => ({ ...prev, search: false }));
        }
      }, 500);
    },
    [clearSearchResults],
  );

  const fetchContentsByFilter = useCallback(
    async (filters: FilterOptions): Promise<Content[]> => {
      setLoading((prev) => ({ ...prev, filter: true }));

      try {
        const conditions: any[] = [where('status', '==', 'published')];

        if (filters.categoryId) {
          conditions.push(where('categoryId', '==', filters.categoryId));
        }

        if (filters.genres && filters.genres.length > 0) {
          conditions.push(
            where('genres', 'array-contains-any', filters.genres),
          );
        }

        const q = query(
          collection(firestore, CONTENTS_TABLE),
          ...conditions,
          limit(50),
        );

        const snapshot = await getDocs(q);
        let results = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Content,
        );

        if (filters.stat) {
          results.sort((a, b) => {
            switch (filters.stat) {
              case 'popular':
                return (b.totalViews || 0) - (a.totalViews || 0);
              case 'new':
                const bTime = b.uploadedAt?.toMillis?.() || 0;
                const aTime = a.uploadedAt?.toMillis?.() || 0;
                return bTime - aTime;
              case 'rating':
                return (b.rating || 0) - (a.rating || 0);
              default:
                return 0;
            }
          });
        }

        return results;
      } catch (error) {
        console.error('Error fetching filtered contents:', error);
        return [];
      } finally {
        setLoading((prev) => ({ ...prev, filter: false }));
      }
    },
    [],
  );

  const subscribeLatest = useCallback((type: 'reading' | 'watching') => {
    const q = query(
      collection(firestore, CONTENTS_TABLE),
      where('status', '==', 'published'),
      where('mode', '==', type),
      orderBy('uploadedAt', 'desc'),
      limit(10),
    );

    return onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Content,
        );

        if (type === 'reading') {
          setLatestReadingContents(data);
          if (data.length > 0) setFeaturedReading(data[0]);
        } else {
          setLatestWatchingContents(data);
          if (data.length > 0) setFeaturedWatching(data[0]);
        }

        setLoading((p) => ({ ...p, [type]: false }));
      },
      (error) => {
        console.error(`Error subscribing to latest ${type}:`, error);
        setLoading((p) => ({ ...p, [type]: false }));
      },
    );
  }, []);

  const subscribeTop = useCallback((type: 'reading' | 'watching') => {
    const q = query(
      collection(firestore, CONTENTS_TABLE),
      where('status', '==', 'published'),
      where('mode', '==', type),
      orderBy('totalViews', 'desc'),
      limit(10),
    );
    return onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Content,
        );
        if (type === 'reading') {
          setTopReadingContents(data);
        } else {
          setTopWatchingContents(data);
        }
      },
      (error) => {
        console.error(`Error subscribing to top ${type}:`, error);
      },
    );
  }, []);

  const subscribeCollections = useCallback((type: 'reading' | 'watching') => {
    const q = query(
      collection(firestore, COLLECTIONS_TABLE),
      where('mode', '==', type),
    );
    return onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Collection,
        );
        if (type === 'reading') {
          setCollectionsReading(data);
        } else {
          setCollectionsWatching(data);
        }
      },
      (error) => {
        console.error(`Error subscribing to collections ${type}:`, error);
      },
    );
  }, []);

  const subscribeProgress = useCallback(
    (type: 'reading' | 'watching') => {
      if (!user) return () => {};

      const q = query(
        collection(firestore, USERS_TABLE, user.uid, CONTENT_PROGRESS_TABLE),
        where('status', '==', 'in_progress'),
        where('mode', '==', type),
        limit(5),
      );

      return onSnapshot(
        q,
        (snap) => {
          const data = snap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as ContentProgress,
          );

          if (type === 'reading') {
            setProgressReading(data);
          } else {
            setProgressWatching(data);
          }
        },
        (error) => {
          console.error(`Error subscribing to progress ${type}:`, error);
        },
      );
    },
    [user],
  );

  useEffect(() => {
    const unsubs = [
      subscribeLatest('reading'),
      subscribeLatest('watching'),
      subscribeTop('reading'),
      subscribeTop('watching'),
      subscribeCollections('reading'),
      subscribeCollections('watching'),
      subscribeProgress('reading'),
      subscribeProgress('watching'),
    ];

    return () => {
      unsubs.forEach((u) => u && u());
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [
    subscribeCollections,
    subscribeLatest,
    subscribeProgress,
    subscribeTop,
    user,
  ]);

  const latestContents =
    mode === 'reading' ? latestReadingContents : latestWatchingContents;
  const topContents =
    mode === 'reading' ? topReadingContents : topWatchingContents;
  const collections =
    mode === 'reading' ? collectionsReading : collectionsWatching;
  const inProgress = mode === 'reading' ? progressReading : progressWatching;
  const featuredContent =
    mode === 'reading' ? featuredReading : featuredWatching;

  const fetchCollectionById = useCallback(async (collectionId: string) => {
    const cached = collectionCacheRef.current.get(collectionId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    try {
      const docRef = doc(firestore, COLLECTIONS_TABLE, collectionId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Collection;
        collectionCacheRef.current.set(collectionId, {
          data,
          timestamp: Date.now(),
        });
        return data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching collection:', error);
      return null;
    }
  }, []);

  const fetchContentsByCollection = useCallback(
    async (collectionId: string): Promise<Content[]> => {
      try {
        const collectionQuery = query(
          collection(firestore, CONTENTS_TABLE),
          where('collectionId', '==', collectionId),
          where('status', '==', 'published'),
          orderBy('collectionNum', 'asc'),
        );
        const snapshot = await getDocs(collectionQuery);
        return snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Content,
        );
      } catch (error) {
        console.error('Error fetching collection contents:', error);
        return [];
      }
    },
    [],
  );

  const fetchContentById = useCallback(
    async (
      contentId: string,
      forceRefresh = false,
    ): Promise<Content | null> => {
      const cached = contentCacheRef.current.get(contentId);

      if (
        !forceRefresh &&
        cached &&
        Date.now() - cached.timestamp < CACHE_DURATION
      ) {
        return cached.data;
      }

      try {
        const docRef = doc(firestore, CONTENTS_TABLE, contentId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Content;

          contentCacheRef.current.set(contentId, {
            data,
            timestamp: Date.now(),
          });

          return data;
        }

        contentCacheRef.current.delete(contentId);
        return null;
      } catch (error) {
        console.error('Error fetching content:', error);
        return null;
      }
    },
    [],
  );

  const fetchContentsByCategory = useCallback(
    async (categoryId: string): Promise<Content[]> => {
      try {
        const categoryQuery = query(
          collection(firestore, CONTENTS_TABLE),
          where('categoryId', '==', categoryId),
          where('status', '==', 'published'),
          orderBy('uploadedAt', 'desc'),
        );
        const snapshot = await getDocs(categoryQuery);
        return snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Content,
        );
      } catch (error) {
        console.error('Error fetching category contents:', error);
        return [];
      }
    },
    [],
  );

  const contextValue = useMemo(
    () => ({
      latestReadingContents,
      latestWatchingContents,
      topReadingContents,
      topWatchingContents,
      collectionsReading,
      collectionsWatching,
      progressReading,
      progressWatching,
      featuredReading,
      featuredWatching,

      latestContents,
      topContents,
      collections,
      inProgress,
      featuredContent,

      searchResults,
      isSearching,
      searchError,

      loading,
      fetchCollectionById,
      fetchContentById,
      fetchContentsByCollection,
      fetchContentsByCategory,
      fetchContentsByFilter,
      searchContents,
      clearSearchResults,
    }),
    [
      latestReadingContents,
      latestWatchingContents,
      topReadingContents,
      topWatchingContents,
      collectionsReading,
      collectionsWatching,
      progressReading,
      progressWatching,
      featuredReading,
      featuredWatching,
      latestContents,
      topContents,
      collections,
      inProgress,
      featuredContent,
      searchResults,
      isSearching,
      searchError,
      loading,
      fetchCollectionById,
      fetchContentById,
      fetchContentsByCollection,
      fetchContentsByCategory,
      fetchContentsByFilter,
      searchContents,
      clearSearchResults,
    ],
  );

  return (
    <ContentContext.Provider value={contextValue}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => useContext(ContentContext)!;
