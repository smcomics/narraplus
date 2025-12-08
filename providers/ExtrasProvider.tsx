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
  setDoc,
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
      if (review.isEditing) {
        const reviewsRef = collection(
          firestore,
          'contents',
          review.contentId,
          'reviews'
        );
        const q = query(reviewsRef, where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const reviewDoc = querySnapshot.docs[0];
          await updateDoc(reviewDoc.ref, {
            rating: review.rating,
            reviewText: review?.comment,
            updated_at: new Date(),
          });
        }
      } else {
        const reviewId = `${user.uid}_${Date.now()}`;
        const reviewRef = doc(
          firestore,
          'contents',
          review.contentId,
          'reviews',
          reviewId
        );

        await setDoc(reviewRef, {
          id: reviewId,
          userId: user.uid,
          reviewer: user.displayName || 'Anonymous User',
          rating: review.rating,
          reviewText: review.comment,
          helpfulVote: 0,
          created_at: new Date(),
          updated_at: new Date(),
        });
      }
    } catch (error) {}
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
