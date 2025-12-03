import { CommunityProvider } from '@/providers/CommunityProvider';
import { Stack } from 'expo-router';

export default function CommunityLayout() {
  return (
    <CommunityProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </CommunityProvider>
  );
}
