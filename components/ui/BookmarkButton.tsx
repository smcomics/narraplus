import { useBookmark } from '@/providers/BookmarkProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

const BookmarkButton = ({ content }: { content: Content }) => {
  const { theme } = useTheme();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmark();

  const bookmarked = isBookmarked(content.id!);

  const toggleBookmark = async () => {
    if (bookmarked) {
      await removeBookmark(content.id!);
    } else {
      await addBookmark(content);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.bookmarkButton,
        {
          backgroundColor: bookmarked
            ? theme.colors.background
            : theme.colors.surface + 'CC',
        },
      ]}
      onPress={toggleBookmark}
    >
      <Ionicons
        name={bookmarked ? 'bookmark' : 'bookmark-outline'}
        size={20}
        color={bookmarked ? theme.colors.onSurface : theme.colors.text}
      />
    </TouchableOpacity>
  );
};

export default BookmarkButton;

const styles = StyleSheet.create({
  bookmarkButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 24,
  },
});
