import { CreatePostButton } from '@/components/community/CreatePostButton';
import { PostList } from '@/components/community/PostList';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { useCommunity } from '@/providers/CommunityProvider';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function CommunityScreen() {
  const {
    posts,
    loading,
    loadingMorePosts,
    hasMorePosts,
    fetchMorePosts,
    refreshPosts,
  } = useCommunity();

  return (
    <BackgroundWrapper variant="withCircles">
      <View style={styles.container}>
        {/* <CommunityHeader /> */}
        <PostList
          posts={posts}
          loading={loading}
          refreshing={loading && posts.length > 0}
          loadingMore={loadingMorePosts}
          hasMore={hasMorePosts}
          onRefresh={refreshPosts}
          onEndReached={fetchMorePosts}
        />
        <CreatePostButton />
      </View>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
