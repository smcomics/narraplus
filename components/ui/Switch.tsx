import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Switch as RNSwitch, StyleSheet } from 'react-native';

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  trackColor?: {
    false?: string;
    true?: string;
  };
  thumbColor?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
  trackColor,
  thumbColor,
}) => {
  const { theme } = useTheme();

  const defaultTrackColor = {
    false: theme.colors.surfaceVariant,
    true: theme.colors.primary + '80', // 50% opacity
  };

  const defaultThumbColor = value
    ? theme.colors.primary
    : theme.colors.textTertiary;

  return (
    <RNSwitch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={trackColor || defaultTrackColor}
      thumbColor={thumbColor || defaultThumbColor}
      ios_backgroundColor={theme.colors.surfaceVariant}
      style={styles.switch}
    />
  );
};

const styles = StyleSheet.create({
  switch: {
    transform: [{ scale: 0.8 }],
  },
});
