import { GlassCard } from '@/components/ui/GlassCard';
import { useCategory } from '@/providers/CategoryProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFocusChange?: (focused: boolean) => void;
  onFiltersChange?: (filters: FilterOptions) => void;
  placeholder?: string;
}

export interface FilterOptions {
  categoryId?: string | null;
  stat?: string | null;
  genres?: string[];
}

// Predefined genres
const GENRES = [
  'mystery',
  'romance',
  'super-hero',
  'sci-fic',
  'adventure',
  'fantasy',
  'horror',
  'action',
];

// Stat filter options
const STAT_FILTERS = [
  { id: 'popular', name: 'Most Popular', icon: 'trending-up' },
  { id: 'new', name: 'New Releases', icon: 'time' },
  { id: 'rating', name: 'Top Rated', icon: 'star' },
];

const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  onFocusChange,
  onFiltersChange,
  placeholder = 'Search content, authors, tags...',
}) => {
  const { theme } = useTheme();
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStat, setSelectedStat] = useState<string | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const { categories } = useCategory();

  // Handle genre selection (multiple)
  const handleGenreSelect = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  // Apply all filters
  const applyFilter = () => {
    const filters: FilterOptions = {
      categoryId: selectedCategory,
      stat: selectedStat,
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
    };
    onFiltersChange?.(filters);
    setShowFilterModal(false);
  };

  // Clear all filters
  const clearFilter = () => {
    setSelectedCategory(null);
    setSelectedStat(null);
    setSelectedGenres([]);
    onFiltersChange?.({
      categoryId: null,
      stat: null,
      genres: [],
    });
  };

  // Check if any filter is active
  const isFilterActive =
    selectedCategory || selectedStat || selectedGenres.length > 0;

  const renderCategoryItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategory === item.id && [
          styles.selectedCategoryItem,
          { backgroundColor: theme.colors.primary },
        ],
      ]}
      onPress={() =>
        setSelectedCategory(selectedCategory === item.id ? null : item.id)
      }
    >
      <View style={styles.categoryRadio}>
        {selectedCategory === item.id && (
          <View
            style={[styles.radioSelected, { backgroundColor: '#FFFFFF' }]}
          />
        )}
      </View>
      <Text
        style={[
          styles.categoryName,
          selectedCategory === item.id && [
            styles.selectedCategoryName,
            { color: '#FFFFFF' },
          ],
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderStatFilter = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.statItem,
        selectedStat === item.id && [
          styles.selectedStatItem,
          { backgroundColor: theme.colors.primary },
        ],
      ]}
      onPress={() => setSelectedStat(selectedStat === item.id ? null : item.id)}
    >
      <Ionicons
        name={item.icon}
        size={16}
        color={
          selectedStat === item.id ? theme.colors.fillText : theme.colors.text
        }
        style={styles.statIcon}
      />
      <Text
        style={[
          styles.statName,
          selectedStat === item.id && [
            styles.selectedStatName,
            { color: theme.colors.fillText },
          ],
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderGenreItem = (genre: string) => (
    <TouchableOpacity
      key={genre}
      style={[
        styles.genreItem,
        selectedGenres.includes(genre) && [
          styles.selectedGenreItem,
          { backgroundColor: theme.colors.secondary || theme.colors.primary },
        ],
      ]}
      onPress={() => handleGenreSelect(genre)}
    >
      <View style={styles.genreCheckbox}>
        {selectedGenres.includes(genre) && (
          <Ionicons name="checkmark" size={12} color="#FFFFFF" />
        )}
      </View>
      <Text
        style={[
          styles.genreName,
          selectedGenres.includes(genre) && [
            styles.selectedGenreName,
            { color: '#FFFFFF' },
          ],
        ]}
      >
        {genre.charAt(0).toUpperCase() + genre.slice(1).replace('-', ' ')}
      </Text>
    </TouchableOpacity>
  );

  // Main content for the modal (without nested ScrollView)
  const renderModalContent = () => (
    <>
      {/* Modal Header */}
      <View style={styles.modalHeader}>
        <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
          Filter Content
        </Text>
        <TouchableOpacity onPress={() => setShowFilterModal(false)}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Sort By Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Sort By
        </Text>
        <FlatList
          data={STAT_FILTERS}
          renderItem={renderStatFilter}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsList}
        />
      </View>

      {/* Categories Section */}
      {categories.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Categories
          </Text>
          <View style={styles.categoriesContainer}>
            {categories.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryItem,
                  selectedCategory === item.id && [
                    styles.selectedCategoryItem,
                    { backgroundColor: theme.colors.primary },
                  ],
                ]}
                onPress={() =>
                  setSelectedCategory(
                    selectedCategory === item.id ? null : item.id
                  )
                }
              >
                <View style={styles.categoryRadio}>
                  {selectedCategory === item.id && (
                    <View
                      style={[
                        styles.radioSelected,
                        { backgroundColor: '#FFFFFF' },
                      ]}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.categoryName,
                    selectedCategory === item.id && [
                      styles.selectedCategoryName,
                      { color: theme.colors.fillText },
                    ],
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Genres Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Genres
        </Text>
        <Text
          style={[
            styles.sectionSubtitle,
            { color: theme.colors.textSecondary },
          ]}
        >
          Select one or more genres
        </Text>
        <View style={styles.genresGrid}>
          {GENRES.map((genre) => renderGenreItem(genre))}
        </View>
      </View>

      {/* Active Filters Summary */}
      {(selectedCategory || selectedStat || selectedGenres.length > 0) && (
        <View style={styles.activeFiltersSection}>
          <Text
            style={[styles.activeFiltersTitle, { color: theme.colors.text }]}
          >
            Active Filters
          </Text>
          <View style={styles.activeFiltersList}>
            {selectedCategory && (
              <View
                style={[
                  styles.activeFilterChip,
                  { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {categories.find((c) => c.id === selectedCategory)?.name}
                </Text>
              </View>
            )}
            {selectedStat && (
              <View
                style={[
                  styles.activeFilterChip,
                  { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {STAT_FILTERS.find((s) => s.id === selectedStat)?.name}
                </Text>
              </View>
            )}
            {selectedGenres.map((genre) => (
              <View
                key={genre}
                style={[
                  styles.activeFilterChip,
                  {
                    backgroundColor: theme.colors.secondary + '20',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.activeFilterText,
                    {
                      color: theme.colors.secondary || theme.colors.primary,
                    },
                  ]}
                >
                  {genre.charAt(0).toUpperCase() +
                    genre.slice(1).replace('-', ' ')}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </>
  );

  return (
    <>
      <GlassCard variant="subtle" style={styles.searchCard}>
        <Ionicons
          name="search"
          size={20}
          color={theme.colors.textSecondary}
          style={styles.searchIcon}
        />

        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textTertiary}
          value={searchQuery}
          onChangeText={onSearchChange}
          onFocus={() => onFocusChange?.(true)}
          onBlur={() => onFocusChange?.(false)}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />

        <TouchableOpacity
          onPress={() => setShowFilterModal(true)}
          style={styles.filterButton}
        >
          <Ionicons
            name="filter"
            size={20}
            color={
              isFilterActive ? theme.colors.primary : theme.colors.textTertiary
            }
          />
          {isFilterActive && (
            <View
              style={[
                styles.filterBadge,
                { backgroundColor: theme.colors.primary },
              ]}
            />
          )}
        </TouchableOpacity>

        {searchQuery ? (
          <TouchableOpacity
            onPress={() => onSearchChange('')}
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={theme.colors.textTertiary}
            />
          </TouchableOpacity>
        ) : null}
      </GlassCard>

      {/* Enhanced Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowFilterModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modalContent,
                  {
                    backgroundColor: theme.colors.background,
                    borderWidth: 1,
                    borderColor: theme.colors.surfaceVariant,
                  },
                ]}
              >
                <FlatList
                  data={[{}]} // Single item array
                  renderItem={() => renderModalContent()}
                  keyExtractor={() => 'modal-content'}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.modalScrollContent}
                  ListFooterComponent={
                    <View style={styles.modalFooter}>
                      <TouchableOpacity
                        style={[
                          styles.clearButton,
                          { backgroundColor: theme.colors.surface + '80' },
                        ]}
                        onPress={clearFilter}
                      >
                        <Text
                          style={[
                            styles.clearButtonText,
                            { color: theme.colors.text },
                          ]}
                        >
                          Clear Filter
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.applyButton,
                          { backgroundColor: theme.colors.primary },
                        ]}
                        onPress={applyFilter}
                      >
                        <Text
                          style={[
                            styles.applyButtonText,
                            { color: theme.colors.fillText || '#FFFFFF' },
                          ]}
                        >
                          Apply Filters
                        </Text>
                      </TouchableOpacity>
                    </View>
                  }
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: DarkTheme.radius.appRadius,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    includeFontPadding: false,
  },
  filterButton: {
    padding: 4,
    marginRight: 8,
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalScrollContent: {
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 12,
  },

  // Stats Filters
  statsList: {
    gap: 12,
    paddingRight: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 8,
  },
  selectedStatItem: {
    borderColor: 'transparent',
  },
  statIcon: {
    marginRight: 4,
  },
  statName: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    color: '#FFFFFF',
  },
  selectedStatName: {
    fontFamily: 'Fredoka_600SemiBold',
  },

  // Categories
  categoriesContainer: {
    gap: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedCategoryItem: {
    borderColor: 'transparent',
  },
  categoryRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
    color: '#FFFFFF',
  },
  selectedCategoryName: {
    fontFamily: 'Fredoka_600SemiBold',
  },

  // Genres
  genresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  selectedGenreItem: {
    borderColor: 'transparent',
  },
  genreCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreName: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    color: '#FFFFFF',
  },
  selectedGenreName: {
    fontFamily: 'Fredoka_600SemiBold',
  },

  // Active Filters
  activeFiltersSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  activeFiltersTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 12,
  },
  activeFiltersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  activeFilterText: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
  },

  // Footer
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: DarkTheme.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: DarkTheme.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
});

export default SearchBar;
