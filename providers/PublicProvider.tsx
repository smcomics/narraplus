import { firestore } from "@/firebase";
import { Collection, Content } from "@/types/content.type";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    where
} from "firebase/firestore";
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

const CONTENTS_TABLE = "contents";
const COLLECTIONS_TABLE = "collections";
const CACHE_DURATION = 10 * 60 * 1000;

export interface PublicContentContextType {
  featuredContents: Content[];
  trendingContents: Content[];
  recentContents: Content[];

  previewCollections: Collection[];

  getContentPreview: (contentId: string) => Promise<Content | null>;
  getCollectionPreview: (collectionId: string) => Promise<Collection | null>;
  getContentsByCollection: (collectionId: string) => Promise<Content[]>;

  loading: {
    featured: boolean;
    trending: boolean;
    recent: boolean;
    collections: boolean;
  };
}

const PublicContentContext = createContext<
  PublicContentContextType | undefined
>(undefined);

export const PublicContentProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [featuredContents, setFeaturedContents] = useState<Content[]>([]);
  const [trendingContents, setTrendingContents] = useState<Content[]>([]);
  const [recentContents, setRecentContents] = useState<Content[]>([]);
  const [previewCollections, setPreviewCollections] = useState<Collection[]>(
    [],
  );

  const [loading, setLoading] = useState({
    featured: true,
    trending: true,
    recent: true,
    collections: true,
  });

  const contentCacheRef = useRef<
    Map<string, { data: Content; timestamp: number }>
  >(new Map());
  const collectionCacheRef = useRef<
    Map<string, { data: Collection; timestamp: number }>
  >(new Map());
  const fetchFeaturedContents = useCallback(async () => {
    try {
      const q = query(
        collection(firestore, CONTENTS_TABLE),
        where("status", "==", "published"),
        orderBy("totalViews", "desc"),
        limit(6),
      );

      const snapshot = await getDocs(q);
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Content,
      );

      setFeaturedContents(contents);
    } catch (error) {
      console.error("Error fetching featured contents:", error);
      setFeaturedContents([]);
    } finally {
      setLoading((prev) => ({ ...prev, featured: false }));
    }
  }, []);

  const fetchTrendingContents = useCallback(async () => {
    try {
      const q = query(
        collection(firestore, CONTENTS_TABLE),
        where("status", "==", "published"),
        orderBy("totalViews", "desc"),
        limit(10),
      );

      const snapshot = await getDocs(q);
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Content,
      );

      setTrendingContents(contents);
    } catch (error) {
      console.error("Error fetching trending contents:", error);
      setTrendingContents([]);
    } finally {
      setLoading((prev) => ({ ...prev, trending: false }));
    }
  }, []);

  const fetchRecentContents = useCallback(async () => {
    try {
      const q = query(
        collection(firestore, CONTENTS_TABLE),
        where("status", "==", "published"),
        orderBy("uploadedAt", "desc"),
        limit(10),
      );

      const snapshot = await getDocs(q);
      const contents = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Content,
      );

      setRecentContents(contents);
    } catch (error) {
      console.error("Error fetching recent contents:", error);
      setRecentContents([]);
    } finally {
      setLoading((prev) => ({ ...prev, recent: false }));
    }
  }, []);

  const fetchPreviewCollections = useCallback(async () => {
    try {
      const q = query(collection(firestore, COLLECTIONS_TABLE), limit(5));

      const snapshot = await getDocs(q);
      const collections = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Collection,
      );

      setPreviewCollections(collections);
    } catch (error) {
      console.error("Error fetching preview collections:", error);
      setPreviewCollections([]);
    } finally {
      setLoading((prev) => ({ ...prev, collections: false }));
    }
  }, []);

  const getContentPreview = useCallback(
    async (contentId: string): Promise<Content | null> => {
      const cached = contentCacheRef.current.get(contentId);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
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
        return null;
      } catch (error) {
        console.error("Error fetching content preview:", error);
        return null;
      }
    },
    [],
  );

  const getCollectionPreview = useCallback(
    async (collectionId: string): Promise<Collection | null> => {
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
        console.error("Error fetching collection preview:", error);
        return null;
      }
    },
    [],
  );

  const getContentsByCollection = useCallback(
    async (collectionId: string): Promise<Content[]> => {
      try {
        const q = query(
          collection(firestore, CONTENTS_TABLE),
          where("collectionId", "==", collectionId),
          where("status", "==", "published"),
          orderBy("collectionNum", "asc"),
          limit(3),
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Content,
        );
      } catch (error) {
        console.error("Error fetching collection contents:", error);
        return [];
      }
    },
    [],
  );

  useEffect(() => {
    const contentCache = contentCacheRef.current;
    const collectionCache = collectionCacheRef.current;

    fetchFeaturedContents();
    fetchTrendingContents();
    fetchRecentContents();
    fetchPreviewCollections();

    return () => {
      contentCache.clear();
      collectionCache.clear();
    };
  }, [
    fetchFeaturedContents,
    fetchPreviewCollections,
    fetchRecentContents,
    fetchTrendingContents,
  ]);

  const contextValue = useMemo(
    () => ({
      featuredContents,
      trendingContents,
      recentContents,
      previewCollections,
      getContentPreview,
      getCollectionPreview,
      getContentsByCollection,
      loading,
    }),
    [
      featuredContents,
      trendingContents,
      recentContents,
      previewCollections,
      getContentPreview,
      getCollectionPreview,
      getContentsByCollection,
      loading,
    ],
  );

  return (
    <PublicContentContext.Provider value={contextValue}>
      {children}
    </PublicContentContext.Provider>
  );
};

export const usePublicContent = () => {
  const context = useContext(PublicContentContext);
  if (context === undefined) {
    throw new Error(
      "usePublicContent must be used within a PublicContentProvider",
    );
  }
  return context;
};
