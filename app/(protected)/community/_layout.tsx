import { CommunityTermsGate } from '@/components/community/CommunityTermsGate';
import { CommunityProvider } from '@/providers/CommunityProvider';
import { useCommunityTerms } from '@/hooks/useCommunityTerms';
import { Stack } from 'expo-router';

export default function CommunityLayout() {
  const { acceptedTerms, isLoading, acceptTerms } = useCommunityTerms();

  if (!acceptedTerms) {
    return (
      <CommunityTermsGate
        loading={isLoading}
        onAccept={acceptTerms}
      />
    );
  }

  return (
    <CommunityProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </CommunityProvider>
  );
}
