import { auth } from '@/firebase';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import React from 'react';
import { Alert } from 'react-native';
import { Button } from '../ui/Button';
import { createUserIfNew } from './helper';

WebBrowser.maybeCompleteAuthSession();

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
        (isNewUser && !isIOSSubscriptionPurchaseDisabled
          ? '/(protected)/plans'
          : '/(protected)/home') as any,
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
