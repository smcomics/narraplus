import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';

interface PaginationProps {
  data: any[];
  scrollX: Animated.Value;
  currentIndex: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  data,
  scrollX,
  currentIndex,
}) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();

  return (
    <View style={styles.container}>
      {data.map((_, idx) => {
        const inputRange = [(idx - 1) * width, idx * width, (idx + 1) * width];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 20, 8],
          extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });

        const backgroundColor = scrollX.interpolate({
          inputRange,
          outputRange: [
            theme.colors.textTertiary,
            theme.colors.primary,
            theme.colors.textTertiary,
          ],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={idx.toString()}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
                backgroundColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});
