import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface DropdownItem {
  label: string;
  icon: string;
  onPress: () => void;
  destructive?: boolean;
}

interface DropdownMenuProps {
  visible: boolean;
  items: DropdownItem[];
  onClose: () => void;
  position?: { x: number; y: number };
}

export const PostDropdownMenu: React.FC<DropdownMenuProps> = ({
  visible,
  items,
  onClose,
  position = { x: 0, y: 0 },
}) => {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 150,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  // Calculate safe position for the dropdown
  const MENU_WIDTH = 160;
  const MENU_HEIGHT = items.length * 50 + 16; // Approximate height based on items

  let left = position.x - MENU_WIDTH + 40; // Position to the left of the button
  let top = position.y + 25;

  // Ensure the menu stays within screen bounds
  if (left < 10) {
    left = 10; // Minimum left margin
  } else if (left + MENU_WIDTH > screenWidth - 10) {
    left = screenWidth - MENU_WIDTH - 10; // Maximum right position
  }

  // Check if there's enough space below, if not, position above
  if (top + MENU_HEIGHT > screenHeight - 50) {
    top = position.y - MENU_HEIGHT - 10; // Position above the button
  }

  return (
    <View style={styles.overlayContainer}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      />
      <Animated.View
        style={[
          styles.menuContainer,
          {
            left,
            top,
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <GlassCard variant="elevated" style={styles.menu}>
          {items.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index < items.length - 1 && styles.menuItemBorder,
              ]}
              onPress={() => {
                item.onPress();
                onClose();
              }}
            >
              <Ionicons
                name={item.icon as any}
                size={18}
                color={
                  item.destructive
                    ? theme.colors.error
                    : theme.colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.menuText,
                  {
                    color: item.destructive
                      ? theme.colors.error
                      : theme.colors.text,
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </GlassCard>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuContainer: {
    position: 'absolute',
    width: 160,
    zIndex: 1001,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  menu: {
    padding: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    flex: 1,
  },
});
