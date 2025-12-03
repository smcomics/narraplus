import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

interface GlassCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  variant?: 'default' | 'elevated' | 'subtle';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  variant = 'default',
}) => {
  const { theme } = useTheme();

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: theme.colors.surfaceVariant + 'CC',
          borderColor: theme.colors.primary + '40',
          shadowColor: theme.colors.primary,
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.25,
          shadowRadius: 20,
          elevation: 0,
        };
      case 'subtle':
        return {
          backgroundColor: theme.colors.surfaceVariant + '80',
          borderColor: theme.colors.surfaceVariant + '80',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 5,
        };
      default:
        return {
          backgroundColor: theme.colors.surfaceVariant + 'A0',
          borderColor: theme.colors.primary + '20',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 16,
          elevation: 10,
        };
    }
  };

  return (
    <View style={[styles.container, getVariantStyle(), style]}>{children}</View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: DarkTheme.radius.appRadius,
    borderWidth: 1,
    overflow: 'hidden',
    backdropFilter: 'blur(10px)',
  },
});
