import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button } from './Button';
import { GlassCard } from './GlassCard';

const { width } = Dimensions.get('window');

export interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'info' | 'warning' | 'error' | 'success' | 'confirm';
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  showCloseButton?: boolean;
  destructive?: boolean;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  title,
  message,
  type = 'info',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  onClose,
  showCloseButton = true,
  destructive = false,
}) => {
  const { theme } = useTheme();
  const scaleValue = new Animated.Value(0);
  const opacityValue = new Animated.Value(0);

  const getIconConfig = () => {
    switch (type) {
      case 'success':
        return { name: 'checkmark-circle', color: theme.colors.success };
      case 'error':
        return { name: 'close-circle', color: theme.colors.error };
      case 'warning':
        return { name: 'warning', color: theme.colors.warning };
      case 'confirm':
        return { name: 'help-circle', color: theme.colors.primary };
      default:
        return { name: 'information-circle', color: theme.colors.info };
    }
  };

  const getButtonVariant = () => {
    if (destructive) return 'destructive';
    switch (type) {
      case 'success':
        return 'success';
      case 'error':
        return 'destructive';
      case 'warning':
        return 'warning';
      default:
        return 'primary';
    }
  };

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          tension: 150,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleValue, {
          toValue: 0,
          duration: 150,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 150,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const iconConfig = getIconConfig();
  const buttonVariant = getButtonVariant();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onCancel || onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityValue }]}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onCancel || onClose}
        >
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleValue }],
              },
            ]}
          >
            <TouchableOpacity activeOpacity={1}>
              <GlassCard variant="elevated" style={styles.modalCard}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.iconContainer}>
                    <Ionicons
                      name={iconConfig.name as any}
                      size={32}
                      color={iconConfig.color}
                    />
                  </View>

                  {showCloseButton && (
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={onCancel || onClose}
                    >
                      <Ionicons
                        name="close"
                        size={20}
                        color={theme.colors.textSecondary}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Content */}
                <View style={styles.content}>
                  <Text style={[styles.title, { color: theme.colors.text }]}>
                    {title}
                  </Text>
                  <Text
                    style={[
                      styles.message,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {message}
                  </Text>
                </View>

                {/* Actions */}
                <View style={styles.actions}>
                  {(onCancel || type === 'confirm') && (
                    <Button
                      title={cancelText}
                      variant="outline"
                      size="small"
                      onPress={() => onCancel?.() || onClose?.()}
                      style={styles.cancelButton}
                    />
                  )}
                  <Button
                    title={confirmText}
                    variant={buttonVariant as any}
                    size="small"
                    onPress={() => onConfirm?.()}
                  />
                </View>
              </GlassCard>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 400,
  },
  modalCard: {
    padding: 14,
    borderRadius: 20,
    margin: 20,
    minHeight: 250,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  iconContainer: {
    padding: 8,
  },
  closeButton: {
    padding: 4,
    borderRadius: 12,
  },
  content: {
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  cancelButton: {
    flex: 1,
  },
});
