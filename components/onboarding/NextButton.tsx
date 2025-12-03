import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import AppText from '../TypoGraphy/AppText';

interface NextButtonProps {
  scrollTo: () => void;
  currentIndex: number;
  totalSlides: number;
  onSkipPress: () => void;
}

export const NextButton: React.FC<NextButtonProps> = ({
  scrollTo,
  currentIndex,
  totalSlides,
  onSkipPress,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: theme.colors.primary,
            borderRadius: theme.borderRadius.lg,
          },
        ]}
        onPress={scrollTo}
      >
        <Ionicons
          name={
            currentIndex === totalSlides - 1 ? 'checkmark' : 'arrow-forward'
          }
          size={24}
          color={theme.colors.onPrimary}
        />
      </TouchableOpacity>

      {currentIndex !== totalSlides - 1 && (
        <TouchableOpacity style={styles.skipButton} onPress={onSkipPress}>
          <AppText
            variant="medium"
            style={[styles.skipText, { color: theme.colors.textSecondary }]}
          >
            Skip
          </AppText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 30,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 20,
    shadowColor: '#C82BBE',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  skipButton: {
    padding: 10,
  },
  skipText: {
    fontSize: 16,
  },
});
