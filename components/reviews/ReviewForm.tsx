// components/reviews/ReviewForm.tsx
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ReviewFormProps {
  initialRating?: number;
  initialComment?: string;
  onSubmit: (rating: number, comment: string) => void;
  onCancel: () => void;
  isEditing?: boolean;
  loading?: boolean;
}

export const ReviewForm = ({
  initialRating = 0,
  initialComment = '',
  onSubmit,
  onCancel,
  isEditing = false,
  loading = false,
}: ReviewFormProps) => {
  const { theme } = useTheme();
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [touched, setTouched] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert(
        'Rating Required',
        'Please select a rating before submitting your review.'
      );
      return;
    }

    if (comment.trim().length < 10) {
      Alert.alert(
        'Comment Too Short',
        'Please write a more detailed review (at least 10 characters).'
      );
      return;
    }

    onSubmit(rating, comment.trim());
  };

  const handleStarPress = (selectedRating: number) => {
    setTouched(true);
    setRating(selectedRating);
  };

  const isSubmitDisabled =
    rating === 0 || comment.trim().length < 10 || loading;

  return (
    <GlassCard variant="elevated" style={styles.container}>
      <View>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {isEditing ? 'Edit Your Review' : 'Write a Review'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.text }]}>
          How would you rate this comic?
        </Text>
      </View>

      <View>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => handleStarPress(star)}
              style={styles.starButton}
              activeOpacity={0.7}
            >
              <Ionicons
                name={star <= rating ? 'star' : 'star-outline'}
                size={32}
                color="#FFD700"
              />
            </TouchableOpacity>
          ))}
        </View>
        {touched && rating === 0 && (
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            Please select a rating
          </Text>
        )}
      </View>

      <View>
        <Text style={[styles.commentLabel, { color: theme.colors.text }]}>
          Share your thoughts
        </Text>
        <TextInput
          style={[
            styles.commentInput,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.secondary + '40',
              borderColor:
                comment.length > 0 && comment.length < 10
                  ? theme.colors.error
                  : theme.colors.secondary,
            },
          ]}
          value={comment}
          onChangeText={setComment}
          placeholder="What did you like or dislike about this comic?"
          placeholderTextColor={theme.colors.textSecondary}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
        <View style={styles.charCount}>
          <Text
            style={[
              styles.charCountText,
              { color: theme.colors.textSecondary },
            ]}
          >
            {comment.length}/500 characters
          </Text>
          {comment.length > 0 && comment.length < 10 && (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              Minimum 10 characters required
            </Text>
          )}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          onPress={onCancel}
          title="Cancel"
          variant="outline"
          size="small"
          disabled={loading}
          fullWidth={false}
          style={{ flexGrow: 1 }}
        />
        <Button
          onPress={handleSubmit}
          title={isEditing ? 'Update Review' : 'Submit Review'}
          variant="primary"
          size="small"
          disabled={isSubmitDisabled}
          loading={loading}
          fullWidth={false}
          style={{ flexGrow: 1 }}
        />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  starButton: {
    padding: 8,
  },
  commentLabel: {
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 12,
  },
  commentInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    minHeight: 120,
  },
  charCount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  charCountText: {
    fontSize: 12,
    fontFamily: 'Fredoka_300Light',
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 12,
  },
});
