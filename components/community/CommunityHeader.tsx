import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const CommunityHeader: React.FC = () => {
  const { theme } = useTheme();

  return (
    <GlassCard variant="elevated" style={styles.header}>
      <View style={styles.headerContent}>
        <Ionicons name="people" size={24} color={theme.colors.primary} />
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Community
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Connect with fellow readers
          </Text>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  header: {
    // margin: 16,
    marginBottom: 8,
    padding: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
});
