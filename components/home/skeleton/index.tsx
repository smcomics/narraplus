import CollectionsSkeleton from '@/components/skeleton/CollectionSkeleton';
import { ContentCardSkeleton } from '@/components/skeleton/ContentCardSkeleton';
import ProgressSkeleton from '@/components/skeleton/ProgressSkeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const HomeProgressSkeleton = () => {
  return (
    <View style={styles.container}>
      {Array.from({ length: 2 }).map((_, index) => (
        <ProgressSkeleton key={`progress-skeleton-${index}`} />
      ))}
    </View>
  );
};

export const HomeCollectionSkeleton = () => {
  return (
    <View style={styles.container}>
      {Array.from({ length: 3 }).map((_, index) => (
        <CollectionsSkeleton key={`collection-skeleton-${index}`} />
      ))}
    </View>
  );
};

export const HomeContentSkeleton = () => {
  return (
    <View style={styles.container}>
      {Array.from({ length: 3 }).map((_, index) => (
        <ContentCardSkeleton key={`skeleton-${index}`} size="medium" />
      ))}
    </View>
  );
};

export const HomeCategorySkeleton = () => {
  return (
    <View style={styles.container}>
      {Array.from({ length: 3 }).map((_, index) => (
        <ContentCardSkeleton key={`category-skeleton-${index}`} size="medium" />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 16,
  },
});
