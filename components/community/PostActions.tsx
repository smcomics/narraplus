import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PostActionsProps {
  isLiked: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
}

const PostActionsComponent: React.FC<PostActionsProps> = ({
  isLiked,
  onLike,
  onComment,
  onShare,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.action} onPress={onLike}>
        <Ionicons
          name={isLiked ? 'heart' : 'heart-outline'}
          size={20}
          color={isLiked ? theme.colors.error : theme.colors.textSecondary}
        />
        <Text
          style={[styles.actionText, { color: theme.colors.textSecondary }]}
        >
          Like
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.action} onPress={onComment}>
        <Ionicons
          name="chatbubble-outline"
          size={18}
          color={theme.colors.textSecondary}
        />
        <Text
          style={[styles.actionText, { color: theme.colors.textSecondary }]}
        >
          Comment
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.action} onPress={onShare}>
        <Ionicons
          name="share-social-outline"
          size={18}
          color={theme.colors.textSecondary}
        />
        <Text
          style={[styles.actionText, { color: theme.colors.textSecondary }]}
        >
          Share
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export const PostActions = memo(PostActionsComponent);
PostActions.displayName = 'PostActions';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
});
