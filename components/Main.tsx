import CategorySelector from '@/components/home/CategoryLabel';
import FeaturedContent from '@/components/home/FeaturedContent';
import { HomeSection } from '@/components/home/HomeSection';
import {
  RenderCollectionList,
  RenderEmptyState,
  RenderHorizontalContentList,
  RenderProgressContentList,
} from '@/components/home/render';
import {
  HomeCollectionSkeleton,
  HomeContentSkeleton,
  HomeProgressSkeleton,
} from '@/components/home/skeleton';
import StreakModal from '@/components/home/StreakModal';
import { SubscriptionPill } from '@/components/home/SubscriptionPill';
import UserProfileHeader from '@/components/home/UserProfileHeader';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { FeaturedContentSkeleton } from '@/components/skeleton/FeatureContentSkeleton';
import { useCategory } from '@/providers/CategoryProvider';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Collection, Content, ContentProgress } from '@/types/content.type';
import { router } from 'expo-router';
import React, { useCallback } from 'react';
import { FlatList, View } from 'react-native';

const CARD_WIDTH = 160;
const CARD_MARGIN = 8;
const CARD_TOTAL_WIDTH = CARD_WIDTH + CARD_MARGIN * 2;

export default function Main() {
  const { theme } = useTheme();
  const {
    latestContents,
    topContents,
    collections,
    featuredContent,
    loading,
    inProgress,
  } = useContent();
  const { isReadingType } = useCategory();

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: CARD_TOTAL_WIDTH,
      offset: CARD_TOTAL_WIDTH * index,
      index,
    }),
    []
  );

  const sections = [
    {
      title: `Continue ${isReadingType ? 'Reading' : 'Watching'}`,
      data: inProgress,
      loading: loading.inProgress,
      render: (data: ContentProgress[]) => (
        <RenderProgressContentList data={data} getItemLayout={getItemLayout} />
      ),
      skeleton: <HomeProgressSkeleton />,
      showSeeAll: false,
    },
    {
      title: 'Featured Collections',
      data: collections,
      loading: loading.collections,
      render: (data: Collection[]) => <RenderCollectionList data={data} />,
      skeleton: <HomeCollectionSkeleton />,
      showSeeAll: false,
    },
    {
      title: 'Latest Releases',
      data: latestContents,
      loading: loading.latest,
      render: (data: Content[]) => (
        <RenderHorizontalContentList
          data={data}
          getItemLayout={getItemLayout}
        />
      ),
      skeleton: <HomeContentSkeleton />,
      showSeeAll: true,
      onSeeAll: () => router.push('/(protected)/library'),
    },
    {
      title: 'Top Reads',
      data: topContents,
      loading: loading.top,
      render: (data: Content[]) => (
        <RenderHorizontalContentList
          data={data}
          getItemLayout={getItemLayout}
        />
      ),
      skeleton: <HomeContentSkeleton />,
      showSeeAll: true,
      onSeeAll: () => router.push('/(protected)/library'),
    },
  ];

  const renderSection = useCallback(
    ({ item }: { item: (typeof sections)[0] }) => {
      const isEmpty = !item.loading && item.data.length === 0;

      return (
        <HomeSection
          title={item.title}
          showSeeAll={item.showSeeAll && !isEmpty}
          onSeeAll={item.onSeeAll}
        >
          {item.loading ? (
            item.skeleton
          ) : isEmpty ? (
            <RenderEmptyState title={item.title} theme={theme} />
          ) : (
            item.render(item.data as any)
          )}
        </HomeSection>
      );
    },
    [theme]
  );

  return (
    <BackgroundWrapper variant="withCircles" isCustomPadding={true}>
      <FlatList
        contentContainerStyle={{ gap: 20, paddingBottom: 20 }}
        data={sections}
        renderItem={renderSection}
        keyExtractor={(item) => item.title}
        ListHeaderComponent={
          <View style={{ gap: theme.gap }}>
            <UserProfileHeader />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <CategorySelector />
              <SubscriptionPill />
            </View>
            {loading.featured ? (
              <FeaturedContentSkeleton />
            ) : (
              featuredContent && <FeaturedContent content={featuredContent} />
            )}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
      <StreakModal />
    </BackgroundWrapper>
  );
}
