// components/ui/Toast.tsx
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  visible?: boolean;
  duration?: number;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  visible = false,
  duration = 3000,
  onDismiss,
}) => {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      // Clear any existing timeouts
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Show animation
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Set timeout to hide
      timeoutRef.current = setTimeout(() => {
        hideToast();
      }, duration) as any;
    } else {
      hideToast();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [visible, duration]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
    });
  };

  const handleDismiss = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    hideToast();
  };

  if (!visible) return null;

  const getToastConfig = () => {
    const config = {
      success: {
        icon: 'checkmark-circle' as const,
        color: theme.colors.success || '#4CAF50',
        bgColor: theme.colors.success || 'rgba(76, 175, 80, 0.1)',
      },
      error: {
        icon: 'close-circle' as const,
        color: theme.colors.error || '#F44336',
        bgColor: theme.colors.error || 'rgba(244, 67, 54, 0.1)',
      },
      warning: {
        icon: 'warning' as const,
        color: theme.colors.warning || '#FF9800',
        bgColor: theme.colors.warning || 'rgba(255, 152, 0, 0.1)',
      },
      info: {
        icon: 'information-circle' as const,
        color: theme.colors.info || '#2196F3',
        bgColor: theme.colors.info || 'rgba(33, 150, 243, 0.1)',
      },
    };
    return config[type];
  };

  const toastConfig = getToastConfig();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: toastConfig.bgColor,
          borderColor: toastConfig.color + '40',
          opacity,
          transform: [
            {
              translateY: slideAnim,
            },
          ],
        },
      ]}
    >
      <View style={styles.content}>
        <Ionicons name={toastConfig.icon} size={24} color={theme.colors.text} />
        <Text style={[styles.message, { color: theme.colors.text }]}>
          {message}
        </Text>
      </View>
      <TouchableOpacity onPress={handleDismiss} style={styles.closeButton}>
        <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    zIndex: 1000,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  message: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
});
