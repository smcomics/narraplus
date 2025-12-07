import { auth } from '@/firebase';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ContentImage from '../ui/ContentImage';
import { GlassCard } from '../ui/GlassCard';

interface UserStats {
  streak: number;
  totalReads: number;
  readingTime: number;
  achievements: number;
}

const ProfileHeader = () => {
  const { theme } = useTheme();
  const { profile } = useProfile();

  const navigateToProfile = () => {
    router.push('/(protected)/account');
  };

  return (
    <GlassCard
      style={{
        marginHorizontal: theme.padding.appPadding,
      }}
    >
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.userSection}
          onPress={navigateToProfile}
          activeOpacity={0.8}
        >
          {profile?.photoURL ? (
            <ContentImage uri={profile?.photoURL} width={40} height={40} />
          ) : (
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 10,
                backgroundColor: theme.colors.primary + '20',
              }}
            >
              <Ionicons name="person" size={18} color={theme.colors.primary} />
            </TouchableOpacity>
          )}
          <View style={styles.userInfo}>
            <Text
              style={[styles.greeting, { color: theme.colors.textSecondary }]}
            >
              Welcome back,
            </Text>
            <Text
              style={[styles.userName, { color: theme.colors.text }]}
              numberOfLines={1}
            >
              {auth.currentUser?.displayName || 'Comic Reader'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.streakContainer}>
          <View
            style={[
              styles.streakIcon,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Ionicons name="flame" size={16} color={theme.colors.fillText} />
          </View>
          <View style={styles.streakInfo}>
            <Text style={[styles.streakNumber, { color: theme.colors.text }]}>
              {profile?.streak?.currentDay || 0}
            </Text>
            <Text
              style={[
                styles.streakLabel,
                { color: theme.colors.textSecondary },
              ]}
            >
              Day Streak
            </Text>
          </View>
        </View>
        {/* <SubscriptionPill /> */}
      </View>
    </GlassCard>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  content: {
    flex: 1,
    flexDirection: 'row',
    padding: DarkTheme.padding.glass,
  },
  userSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontFamily: 'Fredoka_300Light',
    marginBottom: 2,
  },
  userName: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },
  statsSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: DarkTheme.colors.primary + '20',
  },
  streakIcon: {
    width: 25,
    height: 25,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  streakInfo: {
    alignItems: 'center',
  },
  streakNumber: {
    fontSize: 18,
    fontFamily: 'Fredoka_700Bold',
    lineHeight: 20,
  },
  streakLabel: {
    fontSize: 10,
    fontFamily: 'Fredoka_400Regular',
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 8,
  },
  additionalStats: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statNumber: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'Fredoka_300Light',
  },
  notificationButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  skeleton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
  },
});
