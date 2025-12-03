// app/(protected)/reviews/create-update.tsx
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import Back from '@/components/ui/Back';
import { GlassCard } from '@/components/ui/GlassCard';
import { firestore } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, StatusBar, StyleSheet, Text, View } from 'react-native';

function AddUpdateReview() {
  const params = useLocalSearchParams();
  const comicId = params.comicId as string;
  const comicTitle = params.comicTitle as string;
  const userRating = params.userRating ? Number(params.userRating) : 0;
  const userComment = (params.userComment as string) || '';
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();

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
      if (isEditing) {
        // Update existing review
        const reviewsRef = collection(firestore, 'comics', comicId, 'reviews');
        const q = query(reviewsRef, where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const reviewDoc = querySnapshot.docs[0];
          await updateDoc(reviewDoc.ref, {
            rating,
            reviewText: comment,
            updated_at: new Date(),
          });
          showToast('Review updated successfully!', 'success');
        }
      } else {
        // Create new review
        const reviewId = `${user.uid}_${Date.now()}`;
        const reviewRef = doc(
          firestore,
          'comics',
          comicId,
          'reviews',
          reviewId
        );

        await setDoc(reviewRef, {
          id: reviewId,
          userId: user.uid,
          reviewer: user.displayName || 'Anonymous User',
          rating,
          reviewText: comment,
          helpfulVote: 0,
          created_at: new Date(),
          updated_at: new Date(),
        });
        showToast('Review submitted successfully!', 'success');
      }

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

      <Back title={comicTitle} />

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
