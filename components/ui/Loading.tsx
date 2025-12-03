import { useTheme } from '@/providers/ThemeProvider';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'pulse' | 'orbital' | 'neuro';
}

const Loading: React.FC<LoadingProps> = ({
  size = 'medium',
  variant = 'neuro',
}) => {
  const { theme } = useTheme();
  const animations = useRef<Animated.Value[]>([]).current;

  // Initialize animations
  for (let i = 0; i < 4; i++) {
    animations[i] = useRef(new Animated.Value(0)).current;
  }

  useEffect(() => {
    const createAnimation = (value: Animated.Value, delay: number) => {
      return Animated.sequence([
        Animated.delay(delay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(value, {
              toValue: 1,
              duration: 1500,
              easing: Easing.bezier(0.4, 0, 0.2, 1),
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 0,
              duration: 1500,
              easing: Easing.bezier(0.4, 0, 0.2, 1),
              useNativeDriver: true,
            }),
          ])
        ),
      ]);
    };

    const anims = animations.map((anim, index) =>
      createAnimation(anim, index * 200)
    );

    Animated.parallel(anims).start();

    return () => {
      animations.forEach((anim) => anim.stopAnimation());
    };
  }, []);

  const getSize = () => {
    switch (size) {
      case 'small':
        return 40;
      case 'medium':
        return 80;
      case 'large':
        return 120;
      default:
        return 80;
    }
  };

  const renderNeuroLoader = () => {
    const containerSize = getSize();
    const dotSize = containerSize / 5;

    return (
      <View
        style={[
          styles.container,
          { width: containerSize, height: containerSize },
        ]}
      >
        {animations.map((anim, index) => {
          const angle = (index * Math.PI) / 2;
          const radius = containerSize / 2 - dotSize / 2;

          const translateX = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [
              radius * Math.cos(angle),
              radius * Math.cos(angle) * 1.5,
            ],
          });

          const translateY = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [
              radius * Math.sin(angle),
              radius * Math.sin(angle) * 1.5,
            ],
          });

          const scale = anim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.8, 1.2, 0.8],
          });

          const opacity = anim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.6, 1, 0.6],
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.neuroDot,
                {
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: theme.colors.primary,
                  transform: [{ translateX }, { translateY }, { scale }],
                  opacity,
                },
              ]}
            />
          );
        })}

        {/* Central glow effect */}
        <View
          style={[
            styles.centralGlow,
            {
              width: dotSize * 1.5,
              height: dotSize * 1.5,
              borderRadius: (dotSize * 1.5) / 2,
              backgroundColor: theme.colors.primary + '40',
            },
          ]}
        />
      </View>
    );
  };

  const renderPulseLoader = () => {
    const containerSize = getSize();

    return (
      <View
        style={[
          styles.container,
          { width: containerSize, height: containerSize },
        ]}
      >
        <Animated.View
          style={[
            styles.pulseCircle,
            {
              width: containerSize,
              height: containerSize,
              borderRadius: containerSize / 2,
              borderWidth: 2,
              borderColor: theme.colors.primary,
              opacity: animations[0].interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 0],
              }),
              transform: [
                {
                  scale: animations[0].interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.5],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.pulseCircle,
            {
              width: containerSize * 0.6,
              height: containerSize * 0.6,
              borderRadius: (containerSize * 0.6) / 2,
              backgroundColor: theme.colors.primary,
              opacity: animations[0].interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.8, 1, 0.8],
              }),
              transform: [
                {
                  scale: animations[0].interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 1.1, 1],
                  }),
                },
              ],
            },
          ]}
        />
      </View>
    );
  };

  const renderOrbitalLoader = () => {
    const containerSize = getSize();
    const orbitSize = containerSize * 0.8;

    return (
      <View
        style={[
          styles.container,
          { width: containerSize, height: containerSize },
        ]}
      >
        {/* Orbit path */}
        <View
          style={[
            styles.orbitPath,
            {
              width: orbitSize,
              height: orbitSize,
              borderRadius: orbitSize / 2,
              borderWidth: 1,
              borderColor: theme.colors.primary + '30',
            },
          ]}
        />

        {/* Orbiting dots */}
        {[0, 1, 2].map((i) => {
          const rotate = animations[i].interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', `${360 * (i + 1)}deg`],
          });

          return (
            <Animated.View
              key={i}
              style={[
                styles.orbitalDotContainer,
                {
                  width: orbitSize,
                  height: orbitSize,
                  transform: [{ rotate }],
                },
              ]}
            >
              <View
                style={[
                  styles.orbitalDot,
                  {
                    width: containerSize / 8,
                    height: containerSize / 8,
                    borderRadius: containerSize / 16,
                    backgroundColor: theme.colors.primary,
                  },
                ]}
              />
            </Animated.View>
          );
        })}

        {/* Center dot */}
        <View
          style={[
            styles.centerDot,
            {
              width: containerSize / 6,
              height: containerSize / 6,
              borderRadius: containerSize / 12,
              backgroundColor: theme.colors.primary,
            },
          ]}
        />
      </View>
    );
  };

  const renderLoader = () => {
    switch (variant) {
      case 'pulse':
        return renderPulseLoader();
      case 'orbital':
        return renderOrbitalLoader();
      case 'neuro':
      default:
        return renderNeuroLoader();
    }
  };

  return <View style={styles.wrapper}>{renderLoader()}</View>;
};

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  // Neuro variant styles
  neuroDot: {
    position: 'absolute',
  },
  centralGlow: {
    position: 'absolute',
  },
  // Pulse variant styles
  pulseCircle: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Orbital variant styles
  orbitPath: {
    position: 'absolute',
  },
  orbitalDotContainer: {
    position: 'absolute',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  orbitalDot: {
    marginTop: 4,
  },
  centerDot: {
    position: 'absolute',
  },
});

export default Loading;
