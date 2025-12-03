import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

interface BackgroundWrapperProps {
  children: ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'withCircles' | 'gradient';
  isCustomPadding?: boolean;
  paddingTop?: number;
  paddingBottom?: number;
}

export const BackgroundWrapper: React.FC<BackgroundWrapperProps> = ({
  children,
  style,
  variant = 'default',
  isCustomPadding = false,
  paddingTop = DarkTheme.padding.paddingTop,
  paddingBottom = 80,
}) => {
  const { theme } = useTheme();

  const renderBackgroundElements = () => {
    if (variant === 'withCircles') {
      return (
        <View style={styles.background}>
          <View
            style={[
              styles.circle,
              styles.circle1,
              { backgroundColor: theme.colors.primary + '20' },
            ]}
          />
          <View
            style={[
              styles.circle,
              styles.circle2,
              { backgroundColor: theme.colors.secondary + '15' },
            ]}
          />
          <View
            style={[
              styles.circle,
              styles.circle3,
              { backgroundColor: theme.colors.primary + '10' },
            ]}
          />
        </View>
      );
    }
    return null;
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          paddingHorizontal: isCustomPadding ? 0 : theme.padding.appPadding,
          gap: theme.gap,
          paddingTop: paddingTop,
          paddingBottom: paddingBottom,
        },
        style,
      ]}
    >
      {renderBackgroundElements()}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingBottom: 80,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circle: {
    position: 'absolute',
    borderRadius: 500,
  },
  circle1: {
    width: 300,
    height: 300,
    top: -100,
    right: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    bottom: -50,
    left: -50,
  },
  circle3: {
    width: 250,
    height: 250,
    top: '40%',
    right: '20%',
  },
  glassContainer: {
    height: 80,
    borderRadius: DarkTheme.radius.appRadius,
    borderWidth: 1,
    overflow: 'hidden',
    // Glass morphism effect
    backdropFilter: 'blur(10px)', // This works on web, for mobile we'll use different approach
    // For mobile, we create the blur effect with shadows and transparency
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
});
