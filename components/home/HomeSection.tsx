import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HomeSectionProps {
  title: string;
  children: React.ReactNode;
  showSeeAll?: boolean;
  onSeeAll?: () => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  title,
  children,
  showSeeAll = false,
  onSeeAll,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {title}
        </Text>
        {showSeeAll && (
          <TouchableOpacity onPress={onSeeAll}>
            <Text style={[styles.seeAll, { color: theme.colors.primary }]}>
              See All
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
  },
  seeAll: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
});
