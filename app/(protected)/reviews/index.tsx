import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { EmptyReviews } from '@/components/reviews/EmptyReviews';
import { ReviewItem } from '@/components/reviews/ReviewItem';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/providers/AuthProvider';
import { useExtras } from '@/providers/ExtrasProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { Review } from '@/types/extras.type';
import { formatDate } from '@/utils/helper';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

export default function ReviewScreen() {
  const params = useLocalSearchParams();
  const contentId = params.contentId as string;
  const contentTitle = params.contentTitle as string;
  const totalReviews = params.totalReviews as string;
  const refresh = params?.refresh as string;
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { listComicReviews, markHelpful } = useExtras();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasUserReviewed, setHasUserReviewed] = useState(false);
  const scrollY = new Animated.Value(0);

  useFocusEffect(
    useCallback(() => {
      if (contentId) {
        loadReviews();
      }
    }, [contentId, refresh]),
  );

  const loadReviews = async () => {
    try {
      setLoading(true);
      const reviewsData = await listComicReviews(contentId);

      setReviews(reviewsData);

      const userHasReviewed = reviewsData?.some(
        (review) => review.userId === user?.uid,
      );

      setHasUserReviewed(userHasReviewed);
    } catch (error) {
      console.error('Error loading reviews:', error);
      showToast('Failed to load reviews', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadReviews();
  };

  const handleHelpful = async (reviewId: string) => {
    try {
      const success = await markHelpful(contentId, reviewId);
      if (success) {
        // Update local state
        setReviews((prev) =>
          prev.map((review) =>
            review.id === reviewId
              ? { ...review, helpfulVote: (review.helpfulVote || 0) + 1 }
              : review,
          ),
        );
        showToast('Marked as helpful!', 'success');
      } else {
        showToast('You have already voted for this review', 'info');
      }
    } catch (error) {
      console.error('Error marking helpful:', error);
      showToast('Failed to mark as helpful', 'error');
    }
  };

  const navigateToAddReview = () => {
    router.push({
      pathname: '/(protected)/reviews/add-review',
      params: {
        contentId,
        contentTitle,
        totalReviews,
        userRating: hasUserReviewed
          ? reviews.find((r) => r.userId === user?.uid)?.rating
          : 0,
        userComment: hasUserReviewed
          ? reviews.find((r) => r.userId === user?.uid)?.reviewText
          : '',
      },
    });
  };

  const renderReviewItem = ({ item }: { item: Review }) => (
    <ReviewItem
      review={item}
      onHelpfulPress={handleHelpful}
      formatDate={formatDate}
    />
  );

  return (
    <BackgroundWrapper variant="withCircles">
      <Back title={contentTitle} subtitle={`${reviews.length} review`} />

      <FlatList
        data={reviews}
        renderItem={renderReviewItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading ? <EmptyReviews /> : null}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
      />

      <View style={styles.fabContainer}>
        <Button
          onPress={navigateToAddReview}
          title={hasUserReviewed ? 'Edit Review' : 'Write Review'}
          variant="primary"
          icon="create"
          size="small"
          style={styles.fabButton}
        />
      </View>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: DarkTheme.padding.appPadding,
    paddingTop: 8,
    paddingBottom: 100,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  fabButton: {
    borderRadius: 25,
  },
});
