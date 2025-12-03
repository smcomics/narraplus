import { Stack } from 'expo-router';
import { PaystackProvider } from 'react-native-paystack-webview';

export default function AccountLayout() {
  const paystack_key_public =
    process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_SECRETE_KEY!;

  return (
    <PaystackProvider publicKey={paystack_key_public} debug={true}>
      <Stack screenOptions={{ headerShown: false }} />
    </PaystackProvider>
  );
}
