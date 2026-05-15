import { auth } from '@/firebase';
import { useTheme } from '@/providers/ThemeProvider';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { OAuthProvider, signInWithCredential } from 'firebase/auth';
import { StyleSheet } from 'react-native';
import { createUserIfNew, randomNonce, sha256 } from './helper';

export default function AppleAuthButton({
  setLoading,
}: {
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { theme } = useTheme();

  const handleContinueWithApple = async () => {
    setLoading(true);
    try {
      const rawNonce = randomNonce();
      const hashedNonce = await sha256(rawNonce);

      const appleCredential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });

      if (!appleCredential.identityToken) {
        throw new Error('No identity token returned from Apple');
      }

      const provider = new OAuthProvider('apple.com');
      const firebaseCredential = provider.credential({
        idToken: appleCredential.identityToken,
        rawNonce,
      });

      const result = await signInWithCredential(auth, firebaseCredential);
      const user = result.user;
      console.log('user 000', user);
      const isNewUser = await createUserIfNew(user);

      router.replace(
        (isNewUser && !isIOSSubscriptionPurchaseDisabled
          ? '/(protected)/plans'
          : '/(protected)/home') as any,
      );

      // signed in
    } catch (e: any) {
      if (e.code === 'ERR_REQUEST_CANCELED') {
        // handle that the user canceled the sign-in flow
        console.log('request canceled', e.code);
      } else {
        // handle other errors
        console.error('sign in error', e);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
      cornerRadius={theme.radius.button}
      style={styles.button}
      onPress={handleContinueWithApple}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    height: 44,
  },
});
