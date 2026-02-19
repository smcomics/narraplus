import CustomTabBar from "@/components/navigations/CustomTabBar";
import { usePushNotifications } from "@/hooks/usePushNotification";
import { useAuth } from "@/providers/AuthProvider";
import { BackgroundAudioProvider } from "@/providers/BackgroundAudioProvider";
import { BookmarkProvider } from "@/providers/BookmarkProvider";
import { ContentProvider } from "@/providers/ContentProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";
import { ProfileProvider } from "@/providers/ProfileProvider";
import { Stack, useSegments } from "expo-router";
import { View } from "react-native";

const TAB_BAR_SCREENS = [
  "home",
  "community",
  "library",
  // 'notifications',
  "account",
  "watch",
];

export default function ProtectedLayout() {
  const segments = useSegments();
  const currentScreen = segments[segments.length - 1] || "home";
  const showTabBar = TAB_BAR_SCREENS.includes(currentScreen);
  const { user } = useAuth();
  usePushNotifications(user?.uid);

  return (
    <BackgroundAudioProvider>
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
    </BackgroundAudioProvider>
  );
}
