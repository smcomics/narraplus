import { EmptyState } from '@/components/EmptyState';
import { Post } from '@/types/community.types';
import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import Loading from '../ui/Loading';
import { PostCard } from './PostCard';

interface PostListProps {
  posts: Post[];
  loading: boolean;
  refreshing?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onRefresh: () => void;
  onEndReached: () => void;
}

export const PostList: React.FC<PostListProps> = ({
  posts,
  loading,
  refreshing = false,
  loadingMore = false,
  hasMore = false,
  onRefresh,
  onEndReached,
}) => {
  const renderItem = useCallback(
    ({ item }: { item: Post }) => <PostCard post={item} />,
    [],
  );

  if (loading && posts.length === 0) {
    return <Loading />;
  }

  return (
    <FlatList
      data={posts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={<EmptyState />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      onEndReached={() => {
        if (hasMore && !loadingMore) {
          onEndReached();
        }
      }}
      onEndReachedThreshold={0.4}
      ListFooterComponent={
        loadingMore ? (
          <View style={{ paddingVertical: 16 }}>
            <ActivityIndicator size="small" />
          </View>
        ) : null
      }
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      updateCellsBatchingPeriod={50}
      windowSize={7}
      removeClippedSubviews
    />
  );
};
