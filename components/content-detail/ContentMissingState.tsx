import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ContentMissingStateProps {
  title: string;
  message: string;
  onBack: () => void;
}

export const ContentMissingState: React.FC<ContentMissingStateProps> = ({
  title,
  message,
  onBack,
}) => {
  const { theme } = useTheme();

  return (
    <BackgroundWrapper variant="withCircles">
      <View style={styles.container}>
        <Ionicons
          name="alert-circle-outline"
          size={60}
          color={theme.colors.error}
        />
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
          {message}
        </Text>
        <TouchableOpacity style={styles.button} onPress={onBack}>
          <Text style={[styles.buttonText, { color: theme.colors.primary }]}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    marginTop: 8,
  },
  buttonText: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
});
