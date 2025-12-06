import CustomTabBar from '@/components/navigations/CustomTabBar';
import { BookmarkProvider } from '@/providers/BookmarkProvider';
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
  'watch',
];

export default function ProtectedLayout() {
  const segments = useSegments();
  const currentScreen = segments[segments.length - 1] || 'home';
  const showTabBar = TAB_BAR_SCREENS.includes(currentScreen);

  return (
    <ProfileProvider>
      <NotificationProvider>
        <ContentProvider>
          <BookmarkProvider>
            <View style={{ flex: 1 }}>
              <Stack screenOptions={{ headerShown: false }} />
              {showTabBar && <CustomTabBar />}
            </View>
          </BookmarkProvider>
        </ContentProvider>
      </NotificationProvider>
    </ProfileProvider>
  );
}
