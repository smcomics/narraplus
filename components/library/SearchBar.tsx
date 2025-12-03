import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity } from 'react-native';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFocusChange: (focused: boolean) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  onFocusChange,
  placeholder = 'Search content, authors, tags...',
}) => {
  const { theme } = useTheme();

  return (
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
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />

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
      ) : (
        <Ionicons
          name="options"
          size={20}
          color={theme.colors.textTertiary}
          style={styles.optionsIcon}
        />
      )}
    </GlassCard>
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
  clearButton: {
    padding: 4,
  },
  optionsIcon: {
    opacity: 0.5,
  },
});

export default SearchBar;
