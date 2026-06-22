import ContentCard from '@/components/cards/ContentCard';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import SearchBar, { FilterOptions } from '@/components/library/SearchBar';
import Loading from '@/components/ui/Loading';
import { useCategory } from '@/providers/CategoryProvider';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const SearchScreen = () => {
  const { theme } = useTheme();
  const {
    loading,
    searchContents,
    searchResults,
    clearSearchResults,
    fetchContentsByFilter,
  } = useContent();

  const { categories } = useCategory();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterResults, setFilterResults] = useState<Content[]>([]);
  const [activeFilters, setActiveFilters] = useState<FilterOptions>({});
  const [loadingFilters, setLoadingFilters] = useState(false);

  const hasActiveFilters = useMemo(
    () => Object.keys(activeFilters).length > 0,
    [activeFilters],
  );

  const getStatName = useCallback((statId: string) => {
    switch (statId) {
      case 'popular':
        return 'Most Popular';
      case 'new':
        return 'New Releases';
      case 'rating':
        return 'Top Rated';
      default:
        return '';
    }
  }, []);

  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);

      if (hasActiveFilters && query.trim()) {
        setActiveFilters({});
        setFilterResults([]);
      }

      if (query.trim() === '') {
        clearSearchResults();
    } else {
      await searchContents(query);
    }
    },
    [clearSearchResults, hasActiveFilters, searchContents],
  );

  const handleFiltersChange = useCallback(
    async (filters: FilterOptions) => {
      setSearchQuery('');
      clearSearchResults();
      setFilterResults([]);

      setActiveFilters(filters);

      const hasFilters =
        filters.categoryId ||
        filters.stat ||
        (filters.genres && filters.genres.length > 0);

      if (hasFilters) {
        setLoadingFilters(true);
        try {
          const response = await fetchContentsByFilter(filters);
          setFilterResults(response);
        } catch (error) {
          console.error('Error fetching filtered content:', error);
        } finally {
          setLoadingFilters(false);
        }
      } else {
        setFilterResults([]);
      }
    },
    [clearSearchResults, fetchContentsByFilter],
  );

  const clearFilters = useCallback(() => {
    setActiveFilters({});
    setFilterResults([]);
    setSearchQuery('');
    clearSearchResults();
  }, [clearSearchResults]);

  const displayData = hasActiveFilters ? filterResults : searchResults;

  const resultsTitle = useMemo(() => {
    if (hasActiveFilters) {
      const filterCount = filterResults.length;
      let title = 'Filtered Results';

      if (activeFilters.stat) {
        title = `${getStatName(activeFilters.stat)} (${filterCount})`;
      } else if (activeFilters.categoryId) {
        const category = categories.find(
          (c) => c.id === activeFilters.categoryId
        );
        title = `${category?.name || 'Category'} (${filterCount})`;
      }

      return title;
    }
    if (searchQuery) {
      return `Search Results (${searchResults.length})`;
    }
    return '';
  }, [
    activeFilters,
    categories,
    filterResults.length,
    getStatName,
    hasActiveFilters,
    searchQuery,
    searchResults.length,
  ]);

  const renderContentItem = useCallback(
    ({ item }: { item: Content }) => (
      <ContentCard content={item} size="medium" gridType="column" />
    ),
    [],
  );

  const renderActiveFilters = () => {
    if (!hasActiveFilters) return null;

    return (
      <View style={styles.activeFiltersContainer}>
        <View style={styles.activeFiltersList}>
          {activeFilters.categoryId && (
            <View
              style={[
                styles.activeFilterChip,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
            >
              <Ionicons name="folder" size={12} color={theme.colors.primary} />
              <Text
                style={[
                  styles.activeFilterText,
                  { color: theme.colors.primary },
                ]}
              >
                {
                  categories.find((c) => c.id === activeFilters.categoryId)
                    ?.name
                }
              </Text>
              <TouchableOpacity
                onPress={() =>
                  handleFiltersChange({ ...activeFilters, categoryId: null })
                }
              >
                <Ionicons name="close" size={12} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          {activeFilters.stat && (
            <View
              style={[
                styles.activeFilterChip,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
            >
              <Ionicons name="filter" size={12} color={theme.colors.primary} />
              <Text
                style={[
                  styles.activeFilterText,
                  { color: theme.colors.primary },
                ]}
              >
                {getStatName(activeFilters.stat)}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  handleFiltersChange({ ...activeFilters, stat: null })
                }
              >
                <Ionicons name="close" size={12} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          {activeFilters.genres?.map((genre) => (
            <View
              key={genre}
              style={[
                styles.activeFilterChip,
                { backgroundColor: theme.colors.secondary + '20' },
              ]}
            >
              <Ionicons
                name="pricetag"
                size={12}
                color={theme.colors.secondary || theme.colors.primary}
              />
              <Text
                style={[
                  styles.activeFilterText,
                  { color: theme.colors.secondary || theme.colors.primary },
                ]}
              >
                {genre.charAt(0).toUpperCase() +
                  genre.slice(1).replace('-', ' ')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const newGenres = activeFilters.genres?.filter(
                    (g) => g !== genre
                  );
                  handleFiltersChange({ ...activeFilters, genres: newGenres });
                }}
              >
                <Ionicons
                  name="close"
                  size={12}
                  color={theme.colors.secondary || theme.colors.primary}
                />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            style={[
              styles.clearAllButton,
              { backgroundColor: theme.colors.error + '20' },
            ]}
            onPress={clearFilters}
          >
            <Text style={[styles.clearAllText, { color: theme.colors.error }]}>
              Clear All
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    const isFilterMode = hasActiveFilters;
    const isLoading =
      (loading.search || loadingFilters) && displayData.length === 0;

    if (isLoading) {
      return (
        <View style={styles.emptyState}>
          <Loading />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            {isFilterMode ? 'Loading filtered content...' : 'Searching...'}
          </Text>
        </View>
      );
    }

    if (isFilterMode && filterResults.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons
            name="filter-outline"
            size={80}
            color={theme.colors.textTertiary}
            style={styles.emptyStateIcon}
          />
          <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
            No matching content
          </Text>
          <Text
            style={[
              styles.emptyStateText,
              { color: theme.colors.textSecondary },
            ]}
          >
            No content matches your current filters. Try adjusting your
            criteria.
          </Text>
          <TouchableOpacity
            style={[
              styles.clearFilterButton,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={clearFilters}
          >
            <Text style={[styles.clearFilterText, { color: '#FFFFFF' }]}>
              Clear Filters
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (searchQuery && searchResults.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons
            name="search-outline"
            size={80}
            color={theme.colors.textTertiary}
            style={styles.emptyStateIcon}
          />
          <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
            No results found
          </Text>
          <Text
            style={[
              styles.emptyStateText,
              { color: theme.colors.textSecondary },
            ]}
          >
            {`No matches for "${searchQuery}". Try different keywords or use filters.`}
          </Text>
        </View>
      );
    }

    // Default empty state
    return (
      <View style={styles.emptyState}>
        <Ionicons
          name="search-outline"
          size={80}
          color={theme.colors.textTertiary}
          style={styles.emptyStateIcon}
        />
        <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
          Search or Filter
        </Text>
        <Text
          style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}
        >
          Search for content by title or author, or use the filter icon to
          browse with advanced filters.
        </Text>
        <View style={styles.emptyStateHint}>
          <Ionicons name="search" size={16} color={theme.colors.textTertiary} />
          <Text
            style={[
              styles.emptyStateHintText,
              { color: theme.colors.textTertiary },
            ]}
          >
            Type to search by title or author
          </Text>
        </View>
        <View style={[styles.emptyStateHint, { marginTop: 8 }]}>
          <Ionicons name="filter" size={16} color={theme.colors.textTertiary} />
          <Text
            style={[
              styles.emptyStateHintText,
              { color: theme.colors.textTertiary },
            ]}
          >
            Tap filter icon for different options
          </Text>
        </View>
      </View>
    );
  };

  const hasResults = displayData.length > 0;

  return (
    <BackgroundWrapper variant="withCircles">
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        placeholder="Search by title and author"
        onFiltersChange={handleFiltersChange}
      />

      {hasResults ? (
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsTitle, { color: theme.colors.text }]}>
              {resultsTitle}
            </Text>
          </View>
          {renderActiveFilters()}
          <FlatList
            data={displayData}
            renderItem={renderContentItem}
            keyExtractor={(item, index) => item.id || `item-${index}`}
            numColumns={2}
            columnWrapperStyle={styles.gridContainer}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            ListHeaderComponent={
              <View
                style={{
                  height: Object.keys(activeFilters).length > 0 ? 8 : 16,
                }}
              />
            }
          />
        </View>
      ) : (
        <FlatList
          data={[]}
          renderItem={null}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.emptyGridContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  activeFiltersContainer: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginTop: 8,
    marginBottom: 12,
  },
  activeFiltersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  activeFilterText: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  clearAllText: {
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
  },
  resultsContainer: {
    flex: 1,
  },
  resultsHeader: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: 8,
  },
  resultsTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
  },
  gridContainer: {
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
    paddingHorizontal: DarkTheme.padding.appPadding,
  },
  gridContent: {
    paddingBottom: 32,
  },
  emptyGridContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateIcon: {
    opacity: 0.5,
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    marginBottom: 20,
  },
  emptyStateHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  emptyStateHintText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
  },
  clearFilterButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  clearFilterText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
});

export default SearchScreen;
