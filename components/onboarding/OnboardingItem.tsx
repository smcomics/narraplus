import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import AppText from '../TypoGraphy/AppText';
import { GlassCard } from '../ui/GlassCard';

interface OnboardingItemProps {
  item: {
    id: string;
    title: string;
    description: string;
    image: any;
  };
}

export const OnboardingItem: React.FC<OnboardingItemProps> = ({ item }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();

  return (
    <View style={[styles.container, { width }]}>
      <View style={styles.imageContainer}>
        <Image
          source={item.image}
          style={[styles.image, { width: width, height: width }]}
          resizeMode="cover"
        />

        <View
          style={[
            styles.glowEffect,
            { backgroundColor: theme.colors.primary + '20' },
          ]}
        />
      </View>
      <GlassCard variant="elevated" style={{ padding: 20 }}>
        <AppText
          variant="medium"
          style={[
            styles.title,
            {
              color: theme.colors.text,
              fontSize: theme.typography.sizes.h2,
            },
          ]}
        >
          {item.title}
        </AppText>
        <AppText
          variant="regular"
          style={[
            styles.description,
            {
              color: theme.colors.textSecondary,
              fontSize: theme.typography.sizes.body,
            },
          ]}
        >
          {item.description}
        </AppText>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  image: {
    zIndex: 2,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  glowEffect: {
    position: 'absolute',
    width: '110%',
    height: '110%',
    borderRadius: 200,
    opacity: 0.5,
  },
  glassCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C82BBE',
    width: '100%',
    alignItems: 'center',
    shadowColor: '#C82BBE',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 4,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    textAlign: 'center',
    lineHeight: 24,
  },
});
