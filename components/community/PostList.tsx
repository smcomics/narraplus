import { EmptyState } from '@/components/EmptyState';
import { Post } from '@/types/community.types';
import React, { useCallback } from 'react';
import { FlatList } from 'react-native';
import Loading from '../ui/Loading';
import { PostCard } from './PostCard';

interface PostListProps {
  posts: Post[];
  loading: boolean;
  onRefresh: () => void;
}

export const PostList: React.FC<PostListProps> = ({ posts, loading }) => {
  if (loading) {
    return <Loading />;
  }

  const renderItem = useCallback(
    ({ item }: { item: Post }) => <PostCard post={item} />,
    [],
  );

  return (
    <FlatList
      data={posts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={<EmptyState />}
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      updateCellsBatchingPeriod={50}
      windowSize={7}
      removeClippedSubviews
    />
  );
};
