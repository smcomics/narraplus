import { useTheme } from '@/providers/ThemeProvider';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Animated,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// Define the component's props interface
interface CollapsingHeaderProps {
  content: Content;
  scrollY: Animated.Value;
  onBack: () => void;
}

const HEADER_MAX_HEIGHT = 300;
const HEADER_MIN_HEIGHT = 100;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;
const STATUS_BAR_HEIGHT = StatusBar.currentHeight || 0;

const CollapsingHeader: React.FC<CollapsingHeaderProps> = ({
  content,
  scrollY,
  onBack,
}) => {
  const { theme } = useTheme();

  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [0, -HEADER_SCROLL_DISTANCE / 2],
    extrapolate: 'clamp',
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE * 0.7, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0, 0],
    extrapolate: 'clamp',
  });

  const smallTitleOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE * 0.7, HEADER_SCROLL_DISTANCE],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.header,
        {
          height: headerHeight,
          backgroundColor: theme.colors.surfaceVariant,
        },
      ]}
    >
      <Animated.Image
        source={{
          uri:
            content?.thumbnail ||
            'https://via.placeholder.com/300x450?text=No+Image',
        }}
        style={[
          styles.headerImage,
          {
            transform: [{ translateY: imageTranslateY }],
          },
        ]}
        resizeMode="cover"
      />
      <View style={styles.headerOverlay} />

      <TouchableOpacity
        style={[
          styles.backButton,
          {
            backgroundColor: theme.colors.surfaceVariant + 'CC',
            top: STATUS_BAR_HEIGHT + 10,
          },
        ]}
        onPress={onBack}
      >
        <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
      </TouchableOpacity>

      {/* Main Title (fades out) */}
      <Animated.View
        style={[styles.headerTitleContainer, { opacity: titleOpacity }]}
      >
        <Text
          style={[styles.headerTitle, { color: theme.colors.text }]}
          numberOfLines={1}
        >
          {content?.title}
        </Text>
      </Animated.View>

      {/* Collapsed Title (fades in at the top) */}
      <Animated.Text
        style={[
          styles.collapsedTitle,
          {
            opacity: smallTitleOpacity,
            color: theme.colors.text,
          },
        ]}
        numberOfLines={1}
      >
        {content?.title}
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    overflow: 'hidden',
  },
  headerImage: {
    width: '100%',
    height: HEADER_MAX_HEIGHT + 50,
    position: 'absolute',
    top: 0,
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backButton: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  headerTitleContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
  },
  collapsedTitle: {
    position: 'absolute',
    top: STATUS_BAR_HEIGHT + 20,
    left: 60,
    right: 16,
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
    zIndex: 15,
  },
});

export default CollapsingHeader;
