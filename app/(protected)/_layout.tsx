import CustomTabBar from '@/components/navigations/CustomTabBar';
import { ContentProvider } from '@/providers/ContentProvider';
import { NotificationProvider } from '@/providers/NotificationProvider';
import { ProfileProvider } from '@/providers/ProfileProvider';
import { Stack, useSegments } from 'expo-router';
import { View } from 'react-native';

const TAB_BAR_SCREENS = [
  'home',
  'community',
  'library',
  // 'notifications',
  'account',
];

export default function ProtectedLayout() {
  const segments = useSegments();
  const currentScreen = segments[segments.length - 1] || 'home';
  const showTabBar = TAB_BAR_SCREENS.includes(currentScreen);

  return (
    <ProfileProvider>
      <NotificationProvider>
        <ContentProvider>
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />
            {showTabBar && <CustomTabBar />}
          </View>
        </ContentProvider>
      </NotificationProvider>
    </ProfileProvider>
  );
}
