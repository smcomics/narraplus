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
  onCategorySelect?: (categoryId: string | null) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  onFocusChange,
  onCategorySelect,
  placeholder = 'Search content, authors, tags...',
}) => {
  const { theme } = useTheme();
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { categories } = useCategory();

  const handleCategorySelect = (categoryId: string) => {
    const newSelection = selectedCategory === categoryId ? null : categoryId;
    setSelectedCategory(newSelection);
  };

  const applyFilter = () => {
    onCategorySelect?.(selectedCategory);
    setShowFilterModal(false);
  };

  const clearFilter = () => {
    setSelectedCategory(null);
    onCategorySelect?.(null);
  };

  const renderCategoryItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategory === item.id && [
          styles.selectedCategoryItem,
          { backgroundColor: theme.colors.primary },
        ],
      ]}
      onPress={() => handleCategorySelect(item.id)}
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
              selectedCategory
                ? theme.colors.primary
                : theme.colors.textTertiary
            }
          />
          {selectedCategory && (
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

      {/* Filter Modal */}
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
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text
                    style={[styles.modalTitle, { color: theme.colors.text }]}
                  >
                    Filter by Category
                  </Text>
                  <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                    <Ionicons
                      name="close"
                      size={24}
                      color={theme.colors.text}
                    />
                  </TouchableOpacity>
                </View>

                {/* Categories List */}
                <FlatList
                  data={categories}
                  renderItem={renderCategoryItem}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.categoriesList}
                  ListHeaderComponent={
                    <Text
                      style={[
                        styles.categoriesHeader,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      Select a category to filter
                    </Text>
                  }
                />

                {/* Modal Footer */}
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
                      style={[styles.applyButtonText, { color: '#FFFFFF' }]}
                    >
                      Apply Filter
                    </Text>
                  </TouchableOpacity>
                </View>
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
  // clearButton: {
  //   padding: 4,
  // },
  optionsIcon: {
    opacity: 0.5,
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
    maxHeight: '80%',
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
  categoriesList: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  categoriesHeader: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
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
    borderRadius: 12,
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
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
});

export default SearchBar;
