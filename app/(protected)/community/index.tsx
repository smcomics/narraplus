import { CreatePostButton } from '@/components/community/CreatePostButton';
import { PostList } from '@/components/community/PostList';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { useCommunity } from '@/providers/CommunityProvider';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function CommunityScreen() {
  const { posts, loading } = useCommunity();

  return (
    <BackgroundWrapper variant="withCircles">
      <View style={styles.container}>
        {/* <CommunityHeader /> */}
        <PostList posts={posts} loading={loading} onRefresh={() => {}} />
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
