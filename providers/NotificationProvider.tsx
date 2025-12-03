import { firestore } from '@/firebase';
import {
  Notification,
  NotificationPreferences,
} from '@/types/notification.type';
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  preferences: NotificationPreferences | null;

  addNotification: (
    data: Omit<Notification, 'id' | 'createdAt' | 'userId'>
  ) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  dismissNotification: (notificationId: string) => Promise<void>;
  clearAll: () => Promise<void>;

  updatePreferences: (
    updates: Partial<NotificationPreferences>
  ) => Promise<void>;
  toggleNotificationType: (
    type: keyof NotificationPreferences['types']
  ) => Promise<void>;

  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType>(
  {} as NotificationContextType
);

export const useNotification = () => useContext(NotificationContext);

// Default preferences
const DEFAULT_PREFERENCES: NotificationPreferences = {
  userId: '',
  email: true,
  push: true,
  inApp: true,
  types: {
    system: true,
    content_update: true,
    new_release: true,
    subscription: true,
    promotion: false,
    reading_reminder: true,
    achievement: true,
  },
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '08:00',
  },
  digest: true,
  digestFrequency: 'daily',
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const unreadCount = notifications.filter((n) => n.status === 'unread').length;

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setPreferences(null);
      setIsLoading(false);
      return;
    }

    const notifRef = collection(firestore, 'users', user.uid, 'notifications');

    const unsubscribe = onSnapshot(
      notifRef,
      (snapshot) => {
        const data: Notification[] = snapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              ...doc.data(),
            } as Notification)
        );
        setNotifications(data);
        setPreferences({ ...DEFAULT_PREFERENCES, userId: user.uid });
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching notifications:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addNotification = async (
    data: Omit<Notification, 'id' | 'createdAt' | 'userId'>
  ) => {
    if (!user) return;

    setIsLoading(true);
    try {
      const notifRef = collection(
        firestore,
        'users',
        user.uid,
        'notifications'
      );
      const payload: Omit<Notification, 'id'> = {
        ...data,
        createdAt: Timestamp.now(),
        userId: user.uid,
      };

      await addDoc(notifRef, payload);
    } catch (err) {
      console.error('Error adding notification:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    if (!user) return;
    const notifRef = doc(
      firestore,
      'users',
      user.uid,
      'notifications',
      notificationId
    );
    await updateDoc(notifRef, { status: 'read', readAt: Timestamp.now() });
  };

  const markAllAsRead = async () => {
    if (!user) return;
    const notifRef = collection(firestore, 'users', user.uid, 'notifications');
    const snapshot = await getDocs(notifRef);

    const updates = snapshot.docs.map((d) =>
      updateDoc(d.ref, { status: 'read', readAt: Timestamp.now() })
    );

    await Promise.all(updates);
  };

  const dismissNotification = async (notificationId: string) => {
    if (!user) return;
    const notifRef = doc(
      firestore,
      'users',
      user.uid,
      'notifications',
      notificationId
    );
    await updateDoc(notifRef, { status: 'dismissed' });
  };

  const clearAll = async () => {
    if (!user) return;
    const notifRef = collection(firestore, 'users', user.uid, 'notifications');
    const snapshot = await getDocs(notifRef);

    const deletes = snapshot.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletes);
  };

  const updatePreferences = async (
    updates: Partial<NotificationPreferences>
  ) => {
    if (!preferences) return;
    setPreferences((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const toggleNotificationType = async (
    type: keyof NotificationPreferences['types']
  ) => {
    if (!preferences) return;
    setPreferences((prev) =>
      prev
        ? {
            ...prev,
            types: {
              ...prev.types,
              [type]: !prev.types[type],
            },
          }
        : prev
    );
  };

  const refreshNotifications = async () => {
    if (!user) return;
    const notifRef = collection(firestore, 'users', user.uid, 'notifications');
    const snapshot = await getDocs(notifRef);
    const data: Notification[] = snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Notification)
    );
    setNotifications(data);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        preferences,
        addNotification,
        markAsRead,
        markAllAsRead,
        dismissNotification,
        clearAll,
        updatePreferences,
        toggleNotificationType,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
