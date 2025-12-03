import { firestore } from '@/firebase';
import { updateProfile, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { generateReferralCode } from './helper';

const processNewAuth = async (user: User) => {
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

    const analyticsRef = doc(firestore, 'analytics', 'analytics');

    await updateDoc(analyticsRef, {
      users: increment(1),
    });
  }
};
