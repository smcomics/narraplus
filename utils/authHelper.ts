import { firestore } from '@/firebase';
import { incrementAnalyticsCounters } from '@/services/analytics.service';
import { updateProfile, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { generateReferralCode } from './helper';

export const processNewAuth = async (user: User) => {
  const usersCollectionRef = collection(firestore, 'users');
  const userDocRef = doc(usersCollectionRef, user?.uid);

  const userDocSnapshot = await getDoc(userDocRef);
  if (!userDocSnapshot.exists()) {
    await updateProfile(user, {
      displayName: user.displayName,
      photoURL: user.photoURL,
    });

    const subscriptionData = {
      status: 'active',
      plan: 'Free Tier',
    };

    await setDoc(userDocRef, {
      packageSub: 'free',
      displayName: user.displayName,
      email: user.email,
      id: user.uid,
      phone: user.phoneNumber,
      coins: 0,
      referral_code: generateReferralCode(user.displayName!, user.uid),
      createdAt: serverTimestamp(),
      subscription: subscriptionData,
    });

    await incrementAnalyticsCounters({ users: 1 });
  }
};
