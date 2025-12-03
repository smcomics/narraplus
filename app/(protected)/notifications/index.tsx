import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { NotificationSkeleton } from '@/components/skeleton/NotificationSkeleton';
import Back from '@/components/ui/Back';
import { useAlert } from '@/hooks/useAlert';
import { useNotification } from '@/providers/NotificationProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Notification } from '@/types/notification.type';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type FilterType = 'all' | 'unread' | 'subscription' | 'content';

export default function NotificationsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { showAlert, alertState, hideAlert } = useAlert();
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    clearAll,
    refreshNotifications,
  } = useNotification();

  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filter notifications
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === 'unread') return notification.status === 'unread';
    if (filter === 'subscription') return notification.type === 'subscription';
    if (filter === 'content')
      return ['content_update', 'new_release'].includes(notification.type);
    return true;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification: Notification) => {
    if (notification.status === 'unread') {
      await markAsRead(notification.id);
    }
  };

  const handleDismiss = async (notificationId: string) => {
    await dismissNotification(notificationId);
    showToast('Notification dismissed', 'success');
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    await markAllAsRead();
    showToast('All notifications marked as read', 'success');
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;

    const confirmed = await showAlert({
      title: 'Clear All Notifications?',
      message:
        'This will permanently remove all your notifications. This action cannot be undone.',
      type: 'warning',
      confirmText: 'Clear All',
      cancelText: 'Cancel',
      destructive: true,
    });

    if (confirmed) {
      await clearAll();
      showToast('All notifications cleared', 'success');
    }
  };

  const filterButtons: { key: FilterType; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'list' },
    { key: 'unread', label: `Unread (${unreadCount})`, icon: 'mail-unread' },
  ];

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="notifications-off"
        size={64}
        color={theme.colors.textTertiary}
        style={styles.emptyIcon}
      />
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
        {filter === 'unread'
          ? 'No unread notifications'
          : 'No notifications yet'}
      </Text>
      <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
        {filter === 'unread'
          ? "You're all caught up! New notifications will appear here."
          : 'Notifications about your account, content updates, and more will appear here.'}
      </Text>
    </View>
  );

  const renderNotificationItem = ({ item }: { item: Notification }) => (
    <NotificationItem
      notification={item}
      onPress={handleNotificationPress}
      onDismiss={handleDismiss}
    />
  );

  return (
    <BackgroundWrapper variant="withCircles">
      <Back title="Notifications" />

      {/* {notifications.length > 0 && (
        <View style={styles.headerActions}>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleMarkAllAsRead}
            >
              <Ionicons
                name="checkmark-done"
                size={20}
                color={theme.colors.primary}
              />
              <Text
                style={[styles.actionText, { color: theme.colors.primary }]}
              >
                Mark All Read
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleClearAll}
          >
            <Ionicons name="trash" size={20} color={theme.colors.error} />
            <Text style={[styles.actionText, { color: theme.colors.error }]}>
              Clear All
            </Text>
          </TouchableOpacity>
        </View>
      )} */}

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {filterButtons.map((button) => (
          <TouchableOpacity
            key={button.key}
            style={[
              styles.filterButton,
              filter === button.key && {
                backgroundColor: theme.colors.primary,
              },
            ]}
            onPress={() => setFilter(button.key)}
          >
            <Ionicons
              name={button.icon as any}
              size={16}
              color={
                filter === button.key
                  ? theme.colors.onPrimary
                  : theme.colors.text
              }
            />
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    filter === button.key
                      ? theme.colors.onPrimary
                      : theme.colors.text,
                },
              ]}
            >
              {button.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Notifications List */}
      {isLoading ? (
        <NotificationSkeleton count={5} />
      ) : (
        <FlatList
          data={filteredNotifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Settings Button */}
      {/* <View style={styles.footer}>
        <Button
          title="Notification Settings"
          variant="outline"
          icon="settings"
          loading={isLoading}
          onPress={async () =>
            // router.push('/(protected)/notifications/notification-settings')
            await addNotification({
              title: 'New chapter released!',
              message: 'Chapter 15 of “Shadow Realm” is now live.',
              type: 'content_update',
              status: 'unread',
            })
          }
          style={styles.settingsButton}
        />
      </View> */}
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
  },
  actionText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 6,
  },
  filterText: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  settingsButton: {
    borderRadius: 12,
  },
});
