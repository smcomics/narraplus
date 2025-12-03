import ContentCard from '@/components/cards/ContentCard';
import CollectionCard from '@/components/home/HomeCollectionCard';
import ProgressContentCard from '@/components/home/ProgressContentCard';
import { Category } from '@/types/category.type';
import { Content } from '@/types/content.type';
import React from 'react';
import { FlatList, Text, View } from 'react-native';

interface RenderProps {
  data: any[];
  getItemLayout?: any;
}

export const RenderHorizontalContentList = ({
  data,
  getItemLayout,
}: RenderProps) => {
  return (
    <FlatList
      horizontal
      data={data}
      renderItem={({ item }) => (
        <ContentCard content={item} size="medium" gridType="row" />
      )}
      keyExtractor={(item) => item.id!}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      getItemLayout={getItemLayout}
      maxToRenderPerBatch={5}
      windowSize={5}
      initialNumToRender={3}
    />
  );
};

export const RenderProgressContentList = ({
  data,
  getItemLayout,
}: RenderProps) => {
  return (
    <FlatList
      horizontal
      data={data}
      renderItem={({ item }) => (
        <ProgressContentCard contentsInProgress={item} />
      )}
      keyExtractor={(item) => item.id!}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      getItemLayout={getItemLayout}
    />
  );
};

export const RenderCollectionList = ({ data }: RenderProps) => {
  return (
    <FlatList
      horizontal
      data={data}
      renderItem={({ item }) => <CollectionCard collection={item} />}
      keyExtractor={(item) => item.id!}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      snapToInterval={280}
      decelerationRate="fast"
    />
  );
};

export const RenderCategoryContentList = ({
  data,
  category,
}: {
  data: Content[];
  category: Category;
}) => {
  return (
    <FlatList
      horizontal
      data={data}
      renderItem={({ item }) => (
        <ContentCard content={item} size="medium" gridType="row" />
      )}
      keyExtractor={(item) => `${category.id}-${item.id}`}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
      maxToRenderPerBatch={5}
      windowSize={5}
      initialNumToRender={3}
    />
  );
};

export const RenderEmptyState = ({
  title,
  theme,
}: {
  title: string;
  theme: any;
}) => {
  return (
    <View
      style={{
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
      }}
    >
      <Text
        style={{
          marginTop: 8,
          fontSize: 14,
          fontFamily: 'Fredoka_400Regular',
          textAlign: 'center',
          color: theme.colors.textTertiary,
        }}
      >
        {title === 'Continue Reading'
          ? 'No reading progress yet'
          : 'No content available'}
      </Text>
    </View>
  );
};
