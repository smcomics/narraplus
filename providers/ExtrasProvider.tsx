import { firestore, storage } from '@/firebase';
import { Review, ReviewPayload } from '@/types/extras.type';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { createContext, ReactNode, useContext } from 'react';
import { useAuth } from './AuthProvider';

const CONTENTS_TABLE = 'contents';
const REVIEWS_TABLE = 'reviews';

interface ExtrasContextType {
  listComicReviews: (comicId: string) => Promise<Review[]>;
  markHelpful: (comicId: string, reviewId: string) => Promise<boolean>;
  hasUserVoted: (reviewId: string) => Promise<boolean>;
  uploadImage: (file: any) => Promise<string>;
  addOrUpdateReview: (review: ReviewPayload) => Promise<void>;
}

export const ExtrasContext = createContext<ExtrasContextType>(
  {} as ExtrasContextType
);

export function ExtrasProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const calculateAverageRating = (
    currentAverage: number,
    currentCount: number,
    previousRating: number | null,
    nextRating: number,
  ) => {
    const safeCount = Math.max(currentCount, 0);

    if (previousRating === null) {
      const nextTotal = safeCount + 1;
      return nextTotal === 0
        ? nextRating
        : ((currentAverage * safeCount) + nextRating) / nextTotal;
    }

    if (safeCount === 0) {
      return nextRating;
    }

    return ((currentAverage * safeCount) - previousRating + nextRating) / safeCount;
  };

  const listComicReviews = async (contentId: string) => {
    try {
      const q = query(
        collection(firestore, CONTENTS_TABLE, contentId, REVIEWS_TABLE),
        orderBy('created_at', 'desc'),
        limit(20)
      );

      const snapshot = await getDocs(q);

      const reviews = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Review[];

      return reviews;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      throw error;
    }
  };

  const addOrUpdateReview = async (review: ReviewPayload) => {
    if (!user) return;

    try {
      const contentRef = doc(firestore, CONTENTS_TABLE, review.contentId);
      const reviewsRef = collection(
        firestore,
        CONTENTS_TABLE,
        review.contentId,
        REVIEWS_TABLE,
      );
      const q = query(reviewsRef, where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const existingReviewDoc = querySnapshot.docs[0] ?? null;
      const reviewId =
        existingReviewDoc?.id || `${user.uid}_${Date.now().toString()}`;
      const reviewRef = doc(
        firestore,
        CONTENTS_TABLE,
        review.contentId,
        REVIEWS_TABLE,
        reviewId,
      );

      await runTransaction(firestore, async (transaction) => {
        const contentSnap = await transaction.get(contentRef);
        const contentData = contentSnap.exists()
          ? contentSnap.data()
          : null;
        const currentAverage = Number(contentData?.rating ?? 0);
        const currentCount = Number(contentData?.reviews ?? 0);

        if (existingReviewDoc) {
          const previousRating = Number(existingReviewDoc.data().rating ?? 0);

          transaction.update(reviewRef, {
            rating: review.rating,
            reviewText: review.comment,
            updated_at: new Date(),
          });

          transaction.set(
            contentRef,
            {
              rating: calculateAverageRating(
                currentAverage,
                currentCount,
                previousRating,
                review.rating,
              ),
              reviews: currentCount,
              totalRatings: currentCount,
              updatedAt: new Date(),
            },
            { merge: true },
          );
          return;
        }

        transaction.set(reviewRef, {
          id: reviewId,
          userId: user.uid,
          reviewer: user.displayName || 'Anonymous User',
          rating: review.rating,
          reviewText: review.comment,
          helpfulVote: 0,
          created_at: new Date(),
          updated_at: new Date(),
        });

        const nextCount = currentCount + 1;
        transaction.set(
          contentRef,
          {
            rating: calculateAverageRating(
              currentAverage,
              currentCount,
              null,
              review.rating,
            ),
            reviews: nextCount,
            totalRatings: nextCount,
            updatedAt: new Date(),
          },
          { merge: true },
        );
      });
    } catch (error) {
      console.error('Error saving review:', error);
      throw error;
    }
  };

  const hasUserVoted = async (reviewId: string): Promise<boolean> => {
    try {
      const votedReviews = await AsyncStorage.getItem('votedReviews');
      if (!votedReviews) return false;

      const votedArray = JSON.parse(votedReviews);
      return votedArray.includes(reviewId);
    } catch (error) {
      console.error('Error checking user vote:', error);
      return false;
    }
  };

  const markHelpful = async (
    contentId: string,
    reviewId: string
  ): Promise<boolean> => {
    try {
      // Check if user already voted
      const alreadyVoted = await hasUserVoted(reviewId);
      if (alreadyVoted) {
        return false;
      }

      // Update the helpful vote count
      const reviewRef = doc(
        firestore,
        CONTENTS_TABLE,
        contentId,
        REVIEWS_TABLE,
        reviewId
      );
      await updateDoc(reviewRef, {
        helpfulVote: increment(1),
      });

      // Store that user voted for this review
      const votedReviews = await AsyncStorage.getItem('votedReviews');
      let votedArray = votedReviews ? JSON.parse(votedReviews) : [];
      votedArray.push(reviewId);
      await AsyncStorage.setItem('votedReviews', JSON.stringify(votedArray));

      return true;
    } catch (error) {
      console.error('Error marking helpful:', error);
      return false;
    }
  };

  const uploadImage = async (file: any) => {
    try {
      const uniqueId = Date.now().toString();
      const imageRef = ref(storage, `post-media/${uniqueId}.jpeg`);
      const response = await fetch(file.uri);
      const blob = await response.blob();

      const metadata = { contentType: 'image/jpeg' };
      await uploadBytes(imageRef, blob, metadata);

      const imageUrl = await getDownloadURL(imageRef);
      return imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image.');
    }
  };

  return (
    <ExtrasContext.Provider
      value={{
        listComicReviews,
        markHelpful,
        hasUserVoted,
        uploadImage,
        addOrUpdateReview,
      }}
    >
      {children}
    </ExtrasContext.Provider>
  );
}

export const useExtras = () => useContext(ExtrasContext);
