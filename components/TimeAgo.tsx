import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Text } from 'react-native';

interface FirestoreTimestampLike {
  seconds: number;
  nanoseconds: number;
  type?: string;
}

interface TimeAgoProps {
  date: Date | FirestoreTimestampLike | null | undefined;
}

export const TimeAgo: React.FC<TimeAgoProps> = ({ date }) => {
  const { theme } = useTheme();

  if (!date) return null;

  // Convert Firestore-like object to JS Date
  const actualDate =
    date instanceof Date
      ? date
      : 'seconds' in date && typeof date.seconds === 'number'
      ? new Date(date.seconds * 1000 + date.nanoseconds / 1_000_000)
      : new Date(date as any);

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks}w ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: diffInDays > 365 ? 'numeric' : undefined,
    });
  };

  return (
    <Text
      style={{
        fontSize: 12,
        fontFamily: 'Fredoka_400Regular',
        color: theme.colors.textSecondary,
      }}
    >
      {getTimeAgo(actualDate)}
    </Text>
  );
};
