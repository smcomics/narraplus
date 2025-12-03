import { useCategory } from '@/providers/CategoryProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { router } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';

const CategorySelector = () => {
  const { theme } = useTheme();
  const { selectedCategory } = useCategory();
  return (
    <TouchableOpacity
      style={[
        styles.categorySelector,
        { backgroundColor: theme.colors.primary + '20' },
      ]}
      onPress={() => router.push('/(category-selection)/category-selection')}
    >
      <Image
        source={require('@/assets/icon.png')}
        style={{ width: 24, height: 24 }}
        resizeMode="contain"
      />
      <Text
        style={[styles.categorySelectorText, { color: theme.colors.primary }]}
      >
        {selectedCategory?.name}
      </Text>
    </TouchableOpacity>
  );
};

export default CategorySelector;

const styles = StyleSheet.create({
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 25,
    alignSelf: 'flex-start',
    marginHorizontal: DarkTheme.padding.appPadding,
  },
  categorySelectorText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
});
