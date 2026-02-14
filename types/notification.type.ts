import { Timestamp } from 'firebase/firestore';

export type NotificationType =
  | 'system'
  | 'content_update'
  | 'new_release'
  | 'subscription'
  | 'promotion'
  | 'reading_reminder'
  | 'achievement';

export type NotificationStatus = 'unread' | 'read' | 'dismissed';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  content?: string;
  status: NotificationStatus;
  data?: {
    contentId?: string;
    collectionId?: string;
    url?: string;
    action?: string;
    image?: string;
  };
  createdAt: Timestamp;
  read: boolean;
  readAt?: Timestamp;
  expiresAt?: Timestamp;
}

export interface NotificationPreferences {
  userId: string;
  email: boolean;
  push: boolean;
  inApp: boolean;
  types: {
    system: boolean;
    content_update: boolean;
    new_release: boolean;
    subscription: boolean;
    promotion: boolean;
    reading_reminder: boolean;
    achievement: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // "22:00"
    end: string; // "08:00"
  };
  digest: boolean; // Daily/weekly digest
  digestFrequency: 'daily' | 'weekly';
}
