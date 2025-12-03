// components/reviews/ReviewItem.tsx
import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Review } from '@/types/extras.type';
import { renderStars } from '@/utils/jsxHelper';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReviewItemProps {
  review: Review;
  onHelpfulPress: (reviewId: string) => void;
  formatDate: (timestamp: any) => string;
}

export const ReviewItem = ({
  review,
  onHelpfulPress,
  formatDate,
}: ReviewItemProps) => {
  const { theme } = useTheme();

  return (
    <GlassCard variant="subtle" style={styles.reviewCard}>
      <View style={[styles.reviewHeader]}>
        <View style={styles.userInfo}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: theme.colors.primary + '20' },
            ]}
          >
            <Ionicons name="person" size={20} color={theme.colors.primary} />
          </View>
          <View>
            <Text style={[styles.userName, { color: theme.colors.text }]}>
              {review.reviewer || 'Anonymous'}
            </Text>
            <Text
              style={[styles.reviewDate, { color: theme.colors.textSecondary }]}
            >
              {formatDate(review.created_at)}
            </Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>{renderStars(review.rating)}</View>
      </View>

      <Text style={[styles.reviewComment, { color: theme.colors.text }]}>
        {review.reviewText || 'No Comment'}
      </Text>

      <View style={styles.reviewFooter}>
        <TouchableOpacity
          style={styles.helpfulButton}
          onPress={() => onHelpfulPress(review.id)}
        >
          <Ionicons
            name="thumbs-up"
            size={16}
            color={theme.colors.textSecondary}
          />
          <Text
            style={[styles.helpfulText, { color: theme.colors.textSecondary }]}
          >
            Helpful ({review.helpfulVote || 0})
          </Text>
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  reviewCard: {
    marginBottom: 16,
    padding: 20,
    gap: DarkTheme.gap,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  reviewDate: {
    fontSize: 12,
    fontFamily: 'Fredoka_300Light',
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  reviewComment: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpfulText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    marginLeft: 4,
  },
});
