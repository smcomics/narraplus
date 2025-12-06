import ContentCard from '@/components/cards/ContentCard';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import SearchBar from '@/components/library/SearchBar';
import Loading from '@/components/ui/Loading';
import { useCategory } from '@/providers/CategoryProvider';
import { useContent } from '@/providers/ContentProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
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
    fetchContentsByCategory,
  } = useContent();

  const { categories } = useCategory();

  const [searchQuery, setSearchQuery] = useState('');
  const [_, setIsSearching] = useState(false);
  const [categoryResults, setCategoryResults] = useState<Content[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('');
  const [loadingCategory, setLoadingCategory] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (selectedCategory && query.trim()) {
      setSelectedCategory(null);
      setSelectedCategoryName('');
      setCategoryResults([]);
    }

    if (query.trim() === '') {
      clearSearchResults();
      setIsSearching(false);
    } else {
      setIsSearching(true);
      await searchContents(query);
    }
  };

  const handleCategoryFilter = async (categoryId: string | null) => {
    setSearchQuery('');
    clearSearchResults();
    setCategoryResults([]);
    setIsSearching(false);

    if (categoryId) {
      setLoadingCategory(true);
      try {
        const category = categories.find((cat) => cat.id === categoryId);
        setSelectedCategory(categoryId);
        setSelectedCategoryName(category?.name || '');

        // Fetch content for this category
        const response = await fetchContentsByCategory(categoryId);
        setCategoryResults(response);
      } catch (error) {
        console.error('Error fetching category content:', error);
      } finally {
        setLoadingCategory(false);
      }
    } else {
      setSelectedCategory(null);
      setSelectedCategoryName('');
      setCategoryResults([]);
    }
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedCategoryName('');
    setCategoryResults([]);
    setSearchQuery('');
    clearSearchResults();
  };

  const getDisplayData = () => {
    if (selectedCategory) {
      return categoryResults;
    }
    return searchResults;
  };

  const getResultsTitle = () => {
    if (selectedCategory) {
      return `${selectedCategoryName} (${categoryResults.length})`;
    }
    if (searchQuery) {
      return `Search Results (${searchResults.length})`;
    }
    return '';
  };

  const renderContentItem = useCallback(
    ({ item }: { item: Content }) => (
      <ContentCard content={item} size="medium" gridType="column" />
    ),
    []
  );

  const renderEmptyState = () => {
    if ((loading.search || loadingCategory) && !getDisplayData().length) {
      return (
        <View style={styles.emptyState}>
          <Loading />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            {selectedCategory
              ? `Loading ${selectedCategoryName}...`
              : 'Searching...'}
          </Text>
        </View>
      );
    }

    if (selectedCategory && categoryResults.length === 0 && !loadingCategory) {
      return (
        <View style={styles.emptyState}>
          <Ionicons
            name="folder-outline"
            size={80}
            color={theme.colors.textTertiary}
            style={styles.emptyStateIcon}
          />
          <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
            No content in {selectedCategoryName}
          </Text>
          <Text
            style={[
              styles.emptyStateText,
              { color: theme.colors.textSecondary },
            ]}
          >
            There's no content available in this category yet.
          </Text>
          <TouchableOpacity
            style={[
              styles.clearFilterButton,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={clearFilters}
          >
            <Text style={[styles.clearFilterText, { color: '#FFFFFF' }]}>
              Browse All Categories
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (searchQuery && searchResults.length === 0 && !loading.search) {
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
            {`No matches for "${searchQuery}". Try different keywords or browse by category.`}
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
          browse by category.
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
            Tap filter icon to browse by category
          </Text>
        </View>
      </View>
    );
  };

  const displayData = getDisplayData();
  const hasResults = displayData.length > 0;

  return (
    <BackgroundWrapper variant="withCircles">
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        placeholder="Search by title and author"
        onCategorySelect={handleCategoryFilter}
      />

      {hasResults ? (
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsTitle, { color: theme.colors.text }]}>
              {getResultsTitle()}
            </Text>
          </View>
          <FlatList
            data={displayData}
            renderItem={renderContentItem}
            keyExtractor={(item, index) => item.id || `item-${index}`}
            numColumns={2}
            columnWrapperStyle={styles.gridContainer}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={{ height: selectedCategory ? 8 : 16 }} />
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
  activeFilterContainer: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  activeFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  activeFilterText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    flex: 1,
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
  resultsContainer: {
    flex: 1,
    paddingTop: 16,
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
});

export default SearchScreen;
