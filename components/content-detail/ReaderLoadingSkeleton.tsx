import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';

interface ReaderLoadingSkeletonProps {
  progress: number;
  progressAnim: Animated.Value;
}

const SIZE = 120;
const STROKE_WIDTH = 10;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const ReaderLoadingSkeleton: React.FC<ReaderLoadingSkeletonProps> = ({
  progress,
  progressAnim,
}) => {
  const { theme } = useTheme();
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);
  const progressPercentage = Math.round(progress * 100);

  const animatedProgress = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  return (
    <View style={styles.container}>
      <View style={styles.ringWrap}>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            stroke="rgba(255,255,255,0.2)"
            fill="none"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
          />

          <AnimatedCircle
            stroke={theme.colors.primary}
            fill="none"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${CIRCUMFERENCE}`}
            strokeDashoffset={animatedProgress}
            strokeLinecap="round"
            rotation="-90"
            origin={`${SIZE / 2}, ${SIZE / 2}`}
          />
        </Svg>

        <View style={styles.centerTextWrap}>
          <Text style={styles.progressText}>{progressPercentage}%</Text>
        </View>
      </View>

      <View style={styles.dotsContainer}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: theme.colors.primary,
                opacity: progressAnim.interpolate({
                  inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                  outputRange: [0.3, 0.6, 0.9, 0.6, 0.3, 0.3],
                }),
                transform: [
                  {
                    scale: progressAnim.interpolate({
                      inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                      outputRange: [0.8, 1, 1.2, 1, 0.8, 0.8],
                    }),
                  },
                ],
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 30,
    backgroundColor: 'transparent',
  },
  ringWrap: {
    width: SIZE,
    height: SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerTextWrap: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    color: '#fff',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
