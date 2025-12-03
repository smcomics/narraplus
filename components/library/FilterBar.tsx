import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

interface FilterBarProps {
  sortBy: 'recent' | 'popular' | 'rating' | 'title';
  onSortChange: (sortBy: 'recent' | 'popular' | 'rating' | 'title') => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ sortBy, onSortChange }) => {
  const { theme } = useTheme();
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const sortOptions = [
    { key: 'recent' as const, icon: 'time-outline', label: 'Recent' },
    { key: 'popular' as const, icon: 'trending-up', label: 'Popular' },
    { key: 'rating' as const, icon: 'star', label: 'Rating' },
    { key: 'title' as const, icon: 'text', label: 'Title' },
  ];

  const getSelectedSortName = () => {
    return sortOptions.find((s) => s.key === sortBy)?.label || 'Sort';
  };

  const closeAllDropdowns = () => {
    setShowSortDropdown(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {/* Sort Dropdown */}
        <View style={styles.dropdownContainer}>
          <TouchableOpacity
            style={[
              styles.dropdownButton,
              { backgroundColor: theme.colors.surface },
            ]}
            onPress={() => {
              setShowSortDropdown(!showSortDropdown);
            }}
          >
            <Ionicons
              name="swap-vertical"
              size={16}
              color={theme.colors.primary}
            />
            <Text
              style={[styles.dropdownButtonText, { color: theme.colors.text }]}
            >
              {getSelectedSortName()}
            </Text>
            <Ionicons
              name={showSortDropdown ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>

          {/* Sort Dropdown Modal */}
          <Modal
            visible={showSortDropdown}
            transparent
            animationType="fade"
            onRequestClose={closeAllDropdowns}
          >
            <TouchableWithoutFeedback onPress={closeAllDropdowns}>
              <View style={styles.modalOverlay}>
                <TouchableWithoutFeedback>
                  <GlassCard variant="elevated" style={styles.dropdownMenu}>
                    {sortOptions.map((option) => (
                      <TouchableOpacity
                        key={option.key}
                        style={[
                          styles.dropdownItem,
                          sortBy === option.key && {
                            backgroundColor: theme.colors.primary + '20',
                          },
                        ]}
                        onPress={() => {
                          onSortChange(option.key);
                          setShowSortDropdown(false);
                        }}
                      >
                        <Ionicons
                          name={option.icon as any}
                          size={16}
                          color={
                            sortBy === option.key
                              ? theme.colors.primary
                              : theme.colors.text
                          }
                        />
                        <Text
                          style={[
                            styles.dropdownItemText,
                            {
                              color:
                                sortBy === option.key
                                  ? theme.colors.primary
                                  : theme.colors.text,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                        {sortBy === option.key && (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={theme.colors.primary}
                          />
                        )}
                      </TouchableOpacity>
                    ))}
                  </GlassCard>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dropdownContainer: {
    flex: 1,
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: DarkTheme.radius.appRadius,
    gap: 8,
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 20,
  },
  dropdownMenu: {
    borderRadius: 12,
    padding: 8,
    maxHeight: 300,
    backgroundColor: DarkTheme.colors.background,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
    marginBottom: 4,
  },
  dropdownItemText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
});

export default FilterBar;
