import { EmptyState } from '@/components/EmptyState';
import { Post } from '@/types/community.types';
import React from 'react';
import { FlatList } from 'react-native';
import { PostCard } from './PostCard';

interface PostListProps {
  posts: Post[];
  loading: boolean;
  onRefresh: () => void;
}

export const PostList: React.FC<PostListProps> = ({ posts, loading }) => {
  // if (loading) {
  //   return <Loading />;
  // }

  return (
    <FlatList
      data={posts}
      renderItem={({ item }) => <PostCard post={item} />}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={<EmptyState />}
    />
  );
};
