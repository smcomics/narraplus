import { firestore } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { getCommunityTermsAcceptedKey } from '@/utils/communityModeration';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export const useCommunityTerms = () => {
  const { user } = useAuth();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadTerms = async () => {
      const uid = user?.uid;

      if (!uid) {
        if (isActive) {
          setAcceptedTerms(false);
          setIsLoading(false);
        }
        return;
      }

      try {
        const localKey = getCommunityTermsAcceptedKey(uid);
        const userRef = doc(firestore, 'users', uid);
        const [localAccepted, userSnap] = await Promise.all([
          AsyncStorage.getItem(localKey),
          getDoc(userRef),
        ]);
        const remoteAccepted = Boolean(
          userSnap.exists() && userSnap.data().communityTermsAcceptedAt,
        );

        if (isActive) {
          setAcceptedTerms(localAccepted === 'true' || remoteAccepted);
        }
      } catch (error) {
        console.error('Failed to load community terms state:', error);
        if (isActive) {
          setAcceptedTerms(false);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadTerms();

    return () => {
      isActive = false;
    };
  }, [user?.uid]);

  const acceptTerms = async () => {
    const uid = user?.uid;
    if (!uid) {
      throw new Error('User must be signed in to accept community terms.');
    }

    const localKey = getCommunityTermsAcceptedKey(uid);
    setAcceptedTerms(true);
    await AsyncStorage.setItem(localKey, 'true');

    try {
      await setDoc(
        doc(firestore, 'users', uid),
        {
          communityTermsAcceptedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.error('Failed to persist community terms acceptance:', error);
    }
  };

  return {
    acceptedTerms,
    isLoading,
    acceptTerms,
  };
};
