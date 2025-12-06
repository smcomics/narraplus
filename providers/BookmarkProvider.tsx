import { Content } from '@/types/content.type';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface BookmarkContextType {
  bookmarks: Content[];
  addBookmark: (item: Content) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  isBookmarked: (id: string) => boolean;
  clearBookmarks: () => Promise<void>; // optional
}

const BOOKMARK_STORAGE_KEY = 'user_bookmarks';

export const BookmarkContext = createContext<BookmarkContextType>({} as any);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Content[]>([]);

  // Load saved bookmarks at app start
  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      const data = await AsyncStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (data) setBookmarks(JSON.parse(data));
    } catch (e) {
      console.error('Failed to load bookmarks:', e);
    }
  };

  const saveToStorage = async (list: Content[]) => {
    setBookmarks(list);
    await AsyncStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(list));
  };

  const addBookmark = async (item: Content) => {
    if (isBookmarked(item.id!)) return;

    const updated = [item, ...bookmarks];
    await saveToStorage(updated);
  };

  const removeBookmark = async (id: string) => {
    const updated = bookmarks.filter((b) => b.id !== id);
    await saveToStorage(updated);
  };

  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id);

  const clearBookmarks = async () => {
    setBookmarks([]);
    await AsyncStorage.removeItem(BOOKMARK_STORAGE_KEY);
  };

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        addBookmark,
        removeBookmark,
        isBookmarked,
        clearBookmarks,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export const useBookmark = () => useContext(BookmarkContext);
