import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface PaymentVerificationModalProps {
  planName: string;
  verificationStatus: 'pending' | 'success' | 'error' | null;
  onClose?: () => void;
}

export const PaymentVerificationModal: React.FC<
  PaymentVerificationModalProps
> = ({ planName, verificationStatus, onClose }) => {
  const { theme } = useTheme();
  const slideValue = new Animated.Value(height);
  const opacityValue = new Animated.Value(0);
  const spinValue = new Animated.Value(0);
  const successScaleValue = new Animated.Value(0.5);
  const errorShakeValue = new Animated.Value(0);
  console.log(verificationStatus);
  const visible = verificationStatus !== null;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideValue, {
          toValue: 0,
          tension: 150,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();

      if (verificationStatus === 'pending') {
        // Start spinning animation for pending state
        Animated.loop(
          Animated.timing(spinValue, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ).start();
      } else if (verificationStatus === 'success') {
        // Success animation - scale up and bounce
        Animated.sequence([
          Animated.spring(successScaleValue, {
            toValue: 1.2,
            tension: 150,
            friction: 3,
            useNativeDriver: true,
          }),
          Animated.spring(successScaleValue, {
            toValue: 1,
            tension: 150,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();
      } else if (verificationStatus === 'error') {
        // Error animation - slight shake
        Animated.sequence([
          Animated.timing(errorShakeValue, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(errorShakeValue, {
            toValue: -1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(errorShakeValue, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
        ]).start();
      }
    } else {
      Animated.parallel([
        Animated.spring(slideValue, {
          toValue: height,
          tension: 150,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 300,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();

      // Stop all animations
      spinValue.stopAnimation();
      successScaleValue.setValue(0.5);
      errorShakeValue.setValue(0);
    }
  }, [visible, verificationStatus]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const errorShake = errorShakeValue.interpolate({
    inputRange: [-1, 1],
    outputRange: [-8, 8],
  });

  const getIconConfig = () => {
    switch (verificationStatus) {
      case 'success':
        return {
          name: 'checkmark-circle' as const,
          color: theme.colors.success,
          animatedStyle: { transform: [{ scale: successScaleValue }] },
        };
      case 'error':
        return {
          name: 'close-circle' as const,
          color: theme.colors.error,
          animatedStyle: { transform: [{ translateX: errorShake }] },
        };
      case 'pending':
      default:
        return {
          name: 'sync' as const,
          color: theme.colors.primary,
          animatedStyle: { transform: [{ rotate: spin }] },
        };
    }
  };

  const getContent = () => {
    switch (verificationStatus) {
      case 'success':
        return {
          title: 'Payment Verified! 🎉',
          message: `Congratulations! Your payment has been successfully verified. You are now subscribed to ${planName}. Welcome to the club!`,
          buttonText: 'Start Exploring',
          buttonAction: () => router.replace('/(protected)/home'),
        };
      case 'error':
        return {
          title: 'Verification Failed',
          message:
            'We encountered an issue verifying your payment. Please check your internet connection and try again. If the problem persists, contact our support team.',
          buttonText: 'Try Again',
          buttonAction: onClose,
        };
      case 'pending':
      default:
        return {
          title: 'Verifying Payment',
          message:
            'Please wait while we verify your payment. This usually takes just a few moments...',
          buttonText: null,
          buttonAction: null,
        };
    }
  };

  const iconConfig = getIconConfig();
  const content = getContent();

  return (
    <Modal visible={visible} transparent animationType="none">
      <TouchableWithoutFeedback>
        <Animated.View style={[styles.overlay, { opacity: opacityValue }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.container,
                {
                  transform: [{ translateY: slideValue }],
                },
              ]}
            >
              <GlassCard variant="elevated" style={styles.modalCard}>
                {/* Animated Icon */}
                <View style={styles.iconContainer}>
                  <Animated.View style={iconConfig.animatedStyle}>
                    <Ionicons
                      name={iconConfig.name}
                      size={80}
                      color={iconConfig.color}
                    />
                  </Animated.View>
                </View>

                {/* Content */}
                <View style={styles.content}>
                  <Text style={[styles.title, { color: theme.colors.text }]}>
                    {content.title}
                  </Text>
                  <Text
                    style={[
                      styles.message,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {content.message}
                  </Text>
                </View>

                {/* Loading Dots - Only show for pending state */}
                {verificationStatus === 'pending' && (
                  <View style={styles.loadingDots}>
                    <Animated.View
                      style={[
                        styles.dot,
                        { backgroundColor: theme.colors.primary },
                        {
                          opacity: spinValue.interpolate({
                            inputRange: [0, 0.25, 0.5, 0.75, 1],
                            outputRange: [0.3, 1, 0.3, 0.3, 0.3],
                          }),
                        },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.dot,
                        { backgroundColor: theme.colors.primary },
                        {
                          opacity: spinValue.interpolate({
                            inputRange: [0, 0.25, 0.5, 0.75, 1],
                            outputRange: [0.3, 0.3, 1, 0.3, 0.3],
                          }),
                        },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.dot,
                        { backgroundColor: theme.colors.primary },
                        {
                          opacity: spinValue.interpolate({
                            inputRange: [0, 0.25, 0.5, 0.75, 1],
                            outputRange: [0.3, 0.3, 0.3, 1, 0.3],
                          }),
                        },
                      ]}
                    />
                  </View>
                )}

                {/* Success Celebration - Only show for success state */}
                {verificationStatus === 'success' && (
                  <View style={styles.celebration}>
                    <Ionicons
                      name="sparkles"
                      size={18}
                      color={theme.colors.warning}
                      style={styles.sparkle}
                    />
                    <Text
                      style={[
                        styles.celebrationText,
                        { color: theme.colors.warning },
                      ]}
                    >
                      Welcome aboard!
                    </Text>
                  </View>
                )}

                {/* Action Button - Only show for success and error states */}
                {content.buttonText && content.buttonAction && (
                  <View style={styles.buttonContainer}>
                    <Button
                      title={content.buttonText}
                      variant={
                        verificationStatus === 'success' ? 'primary' : 'outline'
                      }
                      size="small"
                      onPress={content.buttonAction}
                      style={styles.actionButton}
                      icon={
                        verificationStatus === 'success' ? 'rocket' : 'refresh'
                      }
                    />
                  </View>
                )}
              </GlassCard>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  container: {
    width: '100%',
    height: '90%',
  },
  modalCard: {
    flex: 1,
    margin: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 32,
    paddingTop: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    zIndex: 10,
  },
  iconContainer: {
    marginBottom: 32,
  },
  content: {
    marginBottom: 32,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 34,
  },
  message: {
    fontSize: 18,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 26,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  celebration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
  },
  sparkle: {
    transform: [{ rotate: '-15deg' }],
  },
  celebrationText: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  actionButton: {
    width: '100%',
  },
});
