import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import Back from '@/components/ui/Back';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAuth } from '@/providers/AuthProvider';
import { useExtras } from '@/providers/ExtrasProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StatusBar, StyleSheet, Text, View } from 'react-native';

function AddUpdateReview() {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const contentTitle = params.contentTitle as string;
  const totalReviews = params.totalReviews as string;
  const userRating = params.userRating ? Number(params.userRating) : 0;
  const userComment = (params.userComment as string) || '';
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { addOrUpdateReview } = useExtras();
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState(userComment);
  const [rating, setRating] = useState(userRating);
  const isEditing = userRating > 0;

  const handleSubmit = async (rating: number, comment: string) => {
    if (!user) {
      showToast('Please sign in to submit a review', 'error');
      return;
    }

    setLoading(true);

    try {
      addOrUpdateReview({
        contentId,
        rating,
        comment,
        isEditing,
      });
      showToast('Review submitted successfully!', 'success');
      setComment('');
      setRating(0);
      router.setParams({ refresh: Date.now().toString() });
      router.back();
    } catch (error) {
      console.error('Error saving review:', error);
      showToast('Failed to save review. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (comment.length > 0 || rating > 0) {
      Alert.alert(
        'Discard Review?',
        'Are you sure you want to discard your review?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            onPress: () => router.back(),
            style: 'destructive',
          },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <BackgroundWrapper variant="withCircles">
      <StatusBar hidden={true} />

      <Back title={contentTitle} />

      {/* Review Form */}
      <ReviewForm
        initialRating={userRating}
        initialComment={userComment}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isEditing={isEditing}
        loading={loading}
      />

      {/* Guidelines */}
      <GlassCard variant="subtle" style={styles.guidelines}>
        <Text style={[styles.guidelinesTitle, { color: theme.colors.text }]}>
          Review Guidelines
        </Text>
        <View style={styles.guidelineItem}>
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={theme.colors.success}
          />
          <Text
            style={[
              styles.guidelineText,
              { color: theme.colors.textSecondary },
            ]}
          >
            Be respectful and constructive
          </Text>
        </View>
        <View style={styles.guidelineItem}>
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={theme.colors.success}
          />
          <Text
            style={[
              styles.guidelineText,
              { color: theme.colors.textSecondary },
            ]}
          >
            Share your honest opinion
          </Text>
        </View>
        <View style={styles.guidelineItem}>
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={theme.colors.success}
          />
          <Text
            style={[
              styles.guidelineText,
              { color: theme.colors.textSecondary },
            ]}
          >
            Avoid spoilers
          </Text>
        </View>
      </GlassCard>
    </BackgroundWrapper>
  );
}

export default AddUpdateReview;

const styles = StyleSheet.create({
  guidelines: {
    padding: DarkTheme.padding.glass,
    borderRadius: DarkTheme.radius.appRadius,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  guidelinesTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: DarkTheme.gap,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  guidelineText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginLeft: 8,
  },
});
