import { firestore } from '@/firebase';
import { Category, CategoryWithContent } from '@/types/category.type';
import { Content } from '@/types/content.type';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';

interface CategoryContextType {
  categories: Category[];
  categoryContents: CategoryWithContent[];
  selectedCategory: Category | null;
  storeCategory: (category: Category) => void;
  isReadingType: boolean;
  loading: boolean;
}

const CategoryContext = createContext<CategoryContextType>(
  {} as CategoryContextType
);

const CONTENTS_TABLE = 'contents';
const CATEGORIES_TABLE = 'categories';

export const useCategory = () => useContext(CategoryContext);

export const CategoryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryContents, setCategoryContents] = useState<
    CategoryWithContent[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const storeCategory = (category: Category) => {
    if (!user || !category) return;
    setSelectedCategory(category);
  };

  // Fetch all active categories
  const fetchCategories = async () => {
    try {
      const categoriesQuery = query(collection(firestore, CATEGORIES_TABLE));

      const categoriesSnapshot = await getDocs(categoriesQuery);
      const categoriesData = categoriesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Category[];

      setCategories(categoriesData);
      return categoriesData;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  };

  // Fetch content for a specific category using categoryId
  const fetchContentForCategory = async (
    category: Category,
    contentLimit = 10
  ): Promise<Content[]> => {
    try {
      const contentQuery = query(
        collection(firestore, CONTENTS_TABLE),
        where('status', '==', 'published'),
        where('categoryId', '==', category.id),
        orderBy('uploadedAt', 'desc'),
        limit(contentLimit)
      );

      const contentSnapshot = await getDocs(contentQuery);
      return contentSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Content[];
    } catch (error) {
      console.error(
        `Error fetching content for category ${category.name}:`,
        error
      );
      return [];
    }
  };

  // Fetch content for all categories
  const fetchAllCategoryContent = async (categoriesData: Category[]) => {
    const categoryContentPromises = categoriesData.map(async (category) => {
      const contents = await fetchContentForCategory(category, 10);
      return {
        category,
        contents,
        loading: false,
      } as CategoryWithContent;
    });

    const results = await Promise.allSettled(categoryContentPromises);

    return results.map((result) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        // Handle failed requests gracefully
        return {
          category: {} as Category,
          contents: [],
          loading: false,
          error: 'Failed to load content',
        } as CategoryWithContent;
      }
    });
  };

  const loadCategoryData = async () => {
    try {
      setLoading(true);

      const categoriesData = await fetchCategories();

      const categoryContentData = await fetchAllCategoryContent(categoriesData);
      setCategoryContents(categoryContentData);
    } catch (error) {
      console.error('Error loading category data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadCategoryData();
    }
  }, [user]);

  const isReadingType = selectedCategory?.mode === 'reading';

  return (
    <CategoryContext.Provider
      value={{
        categories,
        categoryContents,
        selectedCategory,
        storeCategory,
        isReadingType,
        loading,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
};
