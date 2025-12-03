import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const RightContent = ({
  top,
  bottom,
}: {
  top?: number | string;
  bottom?: number | string;
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.statsContainer}>
      <Text style={[styles.reviewCount, { color: theme.colors.primary }]}>
        {top}
      </Text>
      <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
        {bottom}
      </Text>
    </View>
  );
};

export default RightContent;

const styles = StyleSheet.create({
  statsContainer: {
    alignItems: 'center',
  },
  reviewCount: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    lineHeight: 22,
  },
  reviewLabel: {
    fontSize: 10,
    fontFamily: 'Fredoka_400Regular',
    marginTop: 2,
  },
});
