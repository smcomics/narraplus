import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const EmptyState: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" style={styles.card}>
        <View style={styles.content}>
          <Ionicons
            name="people-outline"
            size={80}
            color={theme.colors.textSecondary}
          />

          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome to the Community!
          </Text>

          <Text
            style={[styles.description, { color: theme.colors.textSecondary }]}
          >
            Be the first to share your thoughts, book recommendations, or
            reading experiences. Start a conversation and connect with fellow
            readers!
          </Text>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.colors.primary }]}
            onPress={() => router.push('/(protected)/community/create' as any)}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.buttonText}>Create First Post</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    padding: 32,
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
    marginTop: 8,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
});
