import ContentCard from '@/components/cards/ContentCard';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import CategoryFilterBar from '@/components/library/FilterBar';
import SearchBar from '@/components/library/SearchBar';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const LibraryScreen = () => {
  const { theme } = useTheme();
  const {
    allContents,
    loading,
    refreshing,
    fetchMoreContents,
    refreshData,
    hasMoreContents,
  } = useContent();

  const [sortBy, setSortBy] = useState<
    'recent' | 'popular' | 'rating' | 'title'
  >('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const filteredContents = useMemo(() => {
    let filtered = allContents.filter((content) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          content.title.toLowerCase().includes(query) ||
          content.author.toLowerCase().includes(query) ||
          content.tagLine?.toLowerCase().includes(query) ||
          content.genre?.some((g) => g.toLowerCase().includes(query))
        );
      }

      return true;
    });

    // Sort logic
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.totalViews || 0) - (a.totalViews || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'recent':
        default:
          return (
            (b.uploadedAt?.toMillis() || 0) - (a.uploadedAt?.toMillis() || 0)
          );
      }
    });

    return filtered;
  }, [allContents, searchQuery, sortBy]);

  const loadMore = useCallback(() => {
    if (hasMoreContents && !loading.moreContents) {
      fetchMoreContents();
    }
  }, [hasMoreContents, loading.moreContents, fetchMoreContents]);

  const renderContentItem = useCallback(
    ({ item }: { item: Content; index: number }) => (
      <ContentCard content={item} size="medium" gridType="column" />
    ),
    []
  );

  const renderFooter = () => {
    if (!hasMoreContents && filteredContents.length > 0) {
      return (
        <View style={styles.footer}>
          <Ionicons
            name="checkmark-done-circle"
            size={24}
            color={theme.colors.textTertiary}
          />
          <Text
            style={[styles.footerText, { color: theme.colors.textTertiary }]}
          >
            All content loaded • {filteredContents.length} items
          </Text>
        </View>
      );
    }

    if (loading.moreContents) {
      return (
        <View style={styles.footer}>
          <Animated.View
            style={{
              transform: [{ rotate: '360deg' }],
            }}
          >
            <Ionicons name="infinite" size={20} color={theme.colors.primary} />
          </Animated.View>
          <Text style={[styles.footerText, { color: theme.colors.primary }]}>
            Loading more content...
          </Text>
        </View>
      );
    }

    return null;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="search-outline"
        size={80}
        color={theme.colors.textTertiary}
        style={styles.emptyStateIcon}
      />
      <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
        {searchQuery ? 'No matches found' : 'Library is empty'}
      </Text>
      <Text
        style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}
      >
        {searchQuery
          ? `No results for "${searchQuery}". Try different keywords or browse categories.`
          : 'Start exploring our content collection to build your personal library.'}
      </Text>

      {!searchQuery && (
        <View style={styles.emptyStateActions}>
          <Ionicons
            name="compass-outline"
            size={16}
            color={theme.colors.primary}
          />
          <Text
            style={[
              styles.emptyStateActionText,
              { color: theme.colors.primary },
            ]}
          >
            Browse categories to discover content
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <BackgroundWrapper variant="withCircles">
      {/* Search Bar */}
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFocusChange={setIsSearchFocused}
        placeholder="Search content, authors, tags..."
      />
      {/* Category Filter Bar */}
      <CategoryFilterBar sortBy={sortBy} onSortChange={setSortBy} />
      {/* Content Grid */}
      <FlatList
        data={filteredContents}
        renderItem={renderContentItem}
        keyExtractor={(item, index) => index.toString() + item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridContainer}
        contentContainerStyle={[
          styles.gridContent,
          filteredContents.length === 0 && styles.emptyGridContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshData}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
            progressBackgroundColor={theme.colors.surface}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={!loading.allContents ? renderEmptyState : null}
        showsVerticalScrollIndicator={false}
        maxToRenderPerBatch={12}
        windowSize={7}
        initialNumToRender={8}
      />
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 16,
  },
  headerText: {
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    opacity: 0.8,
  },
  gridContainer: {
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  gridContent: {
    paddingBottom: 32,
  },
  emptyGridContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    textAlign: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  emptyStateIcon: {
    opacity: 0.5,
    marginBottom: 8,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 15,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.8,
  },
  emptyStateActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
  },
  emptyStateActionText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
});

export default LibraryScreen;
