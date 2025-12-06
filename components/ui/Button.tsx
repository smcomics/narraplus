import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  textStyle?: TextStyle;
  success?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  success = false,
  fullWidth = true,
}) => {
  const { theme } = useTheme();
  const progress = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  // Loading animation
  useEffect(() => {
    if (loading) {
      // Start progress animation
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: false,
        })
      ).start();

      // Subtle pulse effect
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.02,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      progress.setValue(0);
      pulse.setValue(1);
    }
  }, [loading]);

  // Success animation
  useEffect(() => {
    if (success) {
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.05,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 150,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [success]);

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: theme.radius.button,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      position: 'relative',
      // Add flex: 1 to make button expand by default
      flex: 1,
    };

    const sizeStyle: ViewStyle = {
      paddingVertical: size === 'small' ? 10 : size === 'medium' ? 14 : 18,
      paddingHorizontal: size === 'small' ? 16 : size === 'medium' ? 24 : 32,
      minHeight: size === 'small' ? 44 : size === 'medium' ? 52 : 60,
    };

    // Simplify width handling
    const widthStyle: ViewStyle = fullWidth
      ? {
          width: '100%',
        }
      : {
          // When not fullWidth, let flex: 1 handle expansion
        };

    const getBackgroundColor = () => {
      if (disabled) return theme.colors.textTertiary;
      if (success) return theme.colors.secondary;

      switch (variant) {
        case 'primary':
          return theme.colors.primary;
        case 'secondary':
          return theme.colors.secondary;
        case 'outline':
          return 'transparent';
        case 'text':
          return 'transparent';
        default:
          return theme.colors.primary;
      }
    };

    const getBorderColor = () => {
      if (disabled) return theme.colors.textTertiary;
      if (success) return theme.colors.secondary;

      switch (variant) {
        case 'outline':
          return theme.colors.primary;
        case 'text':
          return 'transparent';
        default:
          return 'transparent';
      }
    };

    return {
      ...baseStyle,
      ...sizeStyle,
      ...widthStyle,
      backgroundColor: getBackgroundColor(),
      borderWidth: variant === 'outline' ? 1 : 0,
      borderColor: getBorderColor(),
      opacity: disabled && !loading ? 0.6 : 1,
      shadowColor:
        variant === 'primary' || variant === 'secondary'
          ? getBackgroundColor()
          : 'transparent',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontSize: size === 'small' ? 14 : size === 'medium' ? 16 : 18,
      fontFamily: 'Fredoka_500Medium',
    };

    if (disabled) return { ...baseStyle, color: theme.colors.textSecondary };
    if (success) return { ...baseStyle, color: theme.colors.onPrimary };

    switch (variant) {
      case 'primary':
      case 'secondary':
        return { ...baseStyle, color: theme.colors.onPrimary };
      case 'outline':
      case 'text':
        return { ...baseStyle, color: theme.colors.primary };
      default:
        return baseStyle;
    }
  };

  // Animated progress background for loading state
  const progressInterpolation = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const progressBackgroundStyle = {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    width: progressInterpolation,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  };

  // Create animated style for the wrapper
  const animatedWrapperStyle = {
    flex: fullWidth ? undefined : 1, // Only use flex when not fullWidth
    transform: [{ scale: loading ? pulse : scale }] as any,
  };

  return (
    <Animated.View style={[animatedWrapperStyle, style]}>
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
      >
        {/* Loading progress background */}
        {loading && <Animated.View style={progressBackgroundStyle} />}

        {/* Content */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: loading ? 0.8 : 1,
            flex: 1,
          }}
        >
          {loading ? (
            <>
              {/* Advanced loading spinner */}
              <Animated.View
                style={[
                  styles.spinnerContainer,
                  { borderColor: getTextStyle().color },
                ]}
              >
                <Animated.View
                  style={[
                    styles.spinner,
                    {
                      borderColor: getTextStyle().color,
                      transform: [
                        {
                          rotate: progress.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '360deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </Animated.View>

              <Text style={[getTextStyle(), textStyle, { marginLeft: 8 }]}>
                Loading...
              </Text>
            </>
          ) : success ? (
            <>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={getTextStyle().color}
                style={{ marginRight: 8 }}
              />
              <Text style={[getTextStyle(), textStyle]}>Success!</Text>
            </>
          ) : (
            <>
              {icon && (
                <Ionicons
                  name={icon}
                  size={20}
                  color={getTextStyle().color}
                  style={{ marginRight: 8 }}
                />
              )}
              <Text style={[getTextStyle(), textStyle]}>{title}</Text>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles: Record<string, ViewStyle> = {
  spinnerContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 10,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  spinner: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderRadius: 8,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
};
