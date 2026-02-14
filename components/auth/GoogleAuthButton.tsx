import { auth, firestore } from '@/firebase';
import { generateReferralCode } from '@/utils/helper';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential, User } from 'firebase/auth';
import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import React from 'react';
import { Alert } from 'react-native';
import { Button } from '../ui/Button';

WebBrowser.maybeCompleteAuthSession();

async function createUserIfNew(user: User): Promise<boolean> {
  const userRef = doc(firestore, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) return false;

  const newUser = {
    id: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
    phone: user.phoneNumber ?? '',
    photoURL: user.photoURL ?? '',
    referral_code: generateReferralCode(user.displayName ?? 'user', user.uid),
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

function GoogleAuthButton({
  loading,
  setLoading,
}: {
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const handleLogin = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const { data } = await GoogleSignin.signIn();
      const credential = GoogleAuthProvider.credential(data?.idToken);
      const result = await signInWithCredential(auth, credential);
      const user = result.user;

      const isNewUser = await createUserIfNew(user);

      router.replace(
        (isNewUser ? '/(protected)/plans' : '/(protected)/home') as any,
      );
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      Alert.alert(
        'Login Failed',
        error instanceof Error ? error.message : 'An unknown error occurred',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      title="Continue with Google"
      onPress={handleLogin}
      variant="outline"
      icon="logo-google"
      size="small"
      style={{ marginBottom: 24 }}
      loading={loading}
      disabled={loading}
    />
  );
}

export default GoogleAuthButton;
