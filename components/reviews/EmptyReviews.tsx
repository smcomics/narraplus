// components/reviews/EmptyReviews.tsx
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export const EmptyReviews = () => {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyState}>
      <Ionicons
        name="chatbubble-ellipses"
        size={64}
        color={theme.colors.textSecondary}
      />
      <Text
        style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}
      >
        No reviews yet
      </Text>
      <Text
        style={[styles.emptyStateSubtext, { color: theme.colors.textTertiary }]}
      >
        Be the first to share your thoughts about this comic!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
  },
});
