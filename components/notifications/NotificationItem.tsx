import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Notification } from '@/types/notification.type';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface NotificationItemProps {
  notification: Notification;
  onPress: (notification: Notification) => void;
  onDismiss: (notificationId: string) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onPress,
  onDismiss,
}) => {
  const { theme } = useTheme();
  const router = useRouter();

  const getIconConfig = () => {
    switch (notification.type) {
      case 'system':
        return { icon: 'information-circle', color: theme.colors.info };
      case 'content_update':
        return { icon: 'refresh', color: theme.colors.primary };
      case 'new_release':
        return { icon: 'rocket', color: theme.colors.success };
      case 'subscription':
        return { icon: 'card', color: theme.colors.warning };
      case 'promotion':
        return { icon: 'gift', color: theme.colors.secondary };
      case 'reading_reminder':
        return { icon: 'time', color: theme.colors.textSecondary };
      case 'achievement':
        return { icon: 'trophy', color: theme.colors.onSurface };
      default:
        return { icon: 'notifications', color: theme.colors.primary };
    }
  };

  const getTimeAgo = () => {
    const now = new Date();
    const created = notification.createdAt?.toDate();
    const diffInMinutes = Math.floor(
      (now.getTime() - created?.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return diffInMinutes ? `${Math.floor(diffInMinutes / 1440)}d ago` : '';
  };

  const iconConfig = getIconConfig();
  const isUnread = !notification.read;

  const handlePress = () => {
    onPress(notification);

    // Navigate if there's a URL or action
    if (notification.data?.url) {
      router.push(notification.data.url as any);
    } else if (notification.data?.contentId) {
      router.push(`/(protected)/content/${notification.data.contentId}` as any);
    }
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <GlassCard
        variant={isUnread ? 'elevated' : 'subtle'}
        style={{
          padding: 16,
          marginBottom: 12,
          borderRadius: 16,
          position: 'relative',
          backgroundColor: isUnread
            ? theme.colors.surfaceVariant
            : theme.colors.surface,
        }}
      >
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons
              name={iconConfig.icon as any}
              size={20}
              color={iconConfig.color}
            />
          </View>

          {/* Text */}
          <View style={styles.textContent}>
            <View style={styles.header}>
              <Text
                style={[
                  styles.title,
                  {
                    color: theme.colors.text,
                    fontFamily: isUnread
                      ? 'Fredoka_600SemiBold'
                      : 'Fredoka_400Regular',
                  },
                ]}
              >
                {notification.title}
              </Text>
              <Text style={[styles.time, { color: theme.colors.textTertiary }]}>
                {getTimeAgo()}
              </Text>
            </View>

            <Text
              style={[
                styles.message,
                {
                  color: isUnread
                    ? theme.colors.textSecondary
                    : theme.colors.textTertiary,
                },
              ]}
            >
              {notification.content || notification.message}
            </Text>
          </View>

          {/* Unread Indicator */}
          {/* {isUnread && (
            <View
              style={[
                styles.unreadIndicator,
                { backgroundColor: theme.colors.primary },
              ]}
            />
          )} */}
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    position: 'relative',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  textContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    lineHeight: 20,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    flexShrink: 0,
  },
  dismissButton: {
    padding: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 18,
  },
  unreadIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 8,
    marginTop: 4,
  },
});
