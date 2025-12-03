// app/(protected)/category-selection.tsx
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import Loading from '@/components/ui/Loading';
import { useCategory } from '@/providers/CategoryProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Category } from '@/types/category.type';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function CategorySelectionScreen() {
  const { theme } = useTheme();
  const { categories, loading, storeCategory } = useCategory();
  const [selectedCategory, setSelectedCategory] =
    React.useState<Category | null>(null);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleContinue = async () => {
    if (!selectedCategory) return;
    storeCategory(selectedCategory);
    router.replace('/(protected)/home');
  };

  if (loading) {
    return (
      <BackgroundWrapper variant="withCircles">
        <View style={styles.loadingContainer}>
          <Loading size="small" />
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Ionicons name="grid" size={48} color={theme.colors.primary} />
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Choose Your Interest
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Select one category that interests you most. You can change this
            anytime.
          </Text>
        </View>

        <View style={styles.categoriesGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => handleCategorySelect(category)}
            >
              <GlassCard
                variant={
                  selectedCategory?.id === category.id ? 'elevated' : 'default'
                }
                style={[
                  styles.categoryCard,
                  selectedCategory?.id === category.id
                    ? {
                        borderColor: theme.colors.primary,
                        borderWidth: 3,
                      }
                    : {},
                  selectedCategory && selectedCategory?.id !== category.id
                    ? {
                        opacity: 0.6,
                      }
                    : {},
                ]}
              >
                <View style={styles.categoryContent}>
                  <Image
                    source={require('@/assets/icon.png')}
                    style={{ width: 52, height: 52 }}
                    resizeMode="contain"
                  />
                  <Text
                    style={[
                      styles.categoryName,
                      {
                        color:
                          selectedCategory?.id === category.id
                            ? theme.colors.primary
                            : theme.colors.text,
                      },
                    ]}
                  >
                    {category.name}
                  </Text>
                </View>

                {selectedCategory?.id === category.id && (
                  <View style={styles.selectedIndicator}>
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={theme.colors.primary}
                    />
                  </View>
                )}
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          {selectedCategory && (
            <Text
              style={[
                styles.selectionText,
                { color: theme.colors.textSecondary },
              ]}
            >
              Selected:{' '}
              {categories.find((c) => c.id === selectedCategory?.id)?.name}
            </Text>
          )}

          <View style={styles.buttonContainer}>
            <Button
              title="Continue"
              onPress={handleContinue}
              variant="primary"
              size="small"
              disabled={!selectedCategory}
            />
          </View>

          <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
            Don't worry, you can change your category anytime from the home
            screen.
          </Text>
        </View>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: DarkTheme.padding.appPadding,
    gap: DarkTheme.gap,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  header: {
    alignItems: 'center',
    gap: DarkTheme.spacing.md,
    paddingVertical: DarkTheme.spacing.xl,
  },
  title: {
    fontSize: DarkTheme.typography.sizes.h1,
    fontFamily: DarkTheme.typography.fonts.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
    lineHeight: 22,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: DarkTheme.spacing.md,
    justifyContent: 'center',
  },
  categoryCard: {
    width: 150,
    height: 150,
    padding: DarkTheme.padding.glass,
  },
  categoryContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: DarkTheme.spacing.sm,
  },
  categoryName: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.medium,
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  footer: {
    gap: DarkTheme.spacing.md,
    paddingVertical: DarkTheme.spacing.xl,
  },
  selectionText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: DarkTheme.spacing.sm,
  },
  note: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
    lineHeight: 18,
  },
});
