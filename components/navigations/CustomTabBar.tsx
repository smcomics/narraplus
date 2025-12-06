// components/navigation/CustomTabBar.tsx
import { useMode } from '@/providers/ModeProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter, useSegments } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ProtectedRoute =
  | 'home'
  | 'account'
  | 'community'
  | 'library'
  | 'notifications'
  | 'watch';

const CustomTabBar = () => {
  const { theme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { setMode, mode } = useMode();

  const currentRoute = segments[segments.length - 1] || 'home';

  const tabs = [
    { name: 'home', title: 'Flip', icon: 'book' },
    { name: 'watch', title: 'Watch', icon: 'play' },
    { name: 'community', title: 'Community', icon: 'people' },
    { name: 'library', title: 'Search', icon: 'search' },
    { name: 'account', title: 'Account', icon: 'person' },
  ];

  const navigateTo = (routeName: ProtectedRoute) => {
    if (routeName === 'watch') setMode('watching');
    if (routeName === 'home') setMode('reading');
    router.push(`/(protected)/${routeName}`);
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <BlurView intensity={25} tint="dark" style={styles.blurView}>
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = currentRoute === tab.name;
            const hasNotifications = tab.name === 'notifications';

            return (
              <TouchableOpacity
                key={tab.name}
                onPress={() => navigateTo(tab.name as ProtectedRoute)}
                style={[
                  styles.tabItem,
                  isActive && { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Ionicons
                  name={(isActive ? tab.icon : `${tab.icon}-outline`) as any}
                  size={24}
                  color={
                    isActive ? theme.colors.primary : theme.colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: isActive
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {tab.title}
                </Text>
                {hasNotifications && !isActive && (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  blurView: {
    overflow: 'hidden',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 30, 30, 0.7)',
    marginHorizontal: 10,
    marginVertical: DarkTheme.padding.appPadding,
    borderRadius: DarkTheme.radius.appRadius,
    padding: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 16,
    gap: 2,
  },
  tabLabel: {
    fontSize: 8,
    fontFamily: 'Fredoka_500Medium',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 24,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default CustomTabBar;
