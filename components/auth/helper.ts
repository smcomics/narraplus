import { firestore } from '@/firebase';
import { generateReferralCode } from '@/utils/helper';
import * as Crypto from 'expo-crypto';
import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

export async function createUserIfNew(user: User): Promise<boolean> {
  const userRef = doc(firestore, 'users', user.uid);
  const snap = await getDoc(userRef);

  console.log('snap 000', snap.exists());

  if (snap.exists()) return false;

  const newUser = {
    id: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? user.email?.split('@')[0] ?? 'User',
    phone: user.phoneNumber ?? '',
    photoURL: user.photoURL ?? '',
    referral_code: generateReferralCode(
      user.displayName ?? user.email?.split('@')[0] ?? 'user',
      user.uid,
    ),
    coins: 0,
    packageSub: 'free',
    subscription: { status: 'active', plan: 'Free' },
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, newUser);

  updateDoc(doc(firestore, 'analytics', 'analytics'), {
    users: increment(1),
  }).catch((err) => console.warn('Analytics update failed:', err));

  return true;
}

export function randomNonce(length = 32) {
  const chars =
    '0123456789ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz-._';
  let result = '';

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

export async function sha256(value: string) {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    value,
  );
}
