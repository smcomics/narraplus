// components/layout/AppHeader.tsx
import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  rightContent?: ReactNode;
  onBackPress?: () => void;
}

export const AppHeader = ({
  title,
  subtitle,
  showBackButton = true,
  rightContent,
  onBackPress,
}: AppHeaderProps) => {
  const { theme } = useTheme();
  const router = useRouter();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <GlassCard variant="elevated" style={styles.headerCard}>
        <View style={styles.headerContent}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackPress}
            >
              <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          )}

          <View
            style={[
              styles.titleContainer,
              !showBackButton && styles.titleContainerCentered,
            ]}
          >
            <Text
              style={[styles.title, { color: theme.colors.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[styles.subtitle, { color: theme.colors.textSecondary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {subtitle}
              </Text>
            )}
          </View>

          {rightContent ? (
            <View style={styles.rightContent}>{rightContent}</View>
          ) : (
            showBackButton && <View style={styles.spacer} />
          )}
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: DarkTheme.padding.paddingTop,
    // marginBottom: 12,
  },
  headerCard: {
    borderRadius: DarkTheme.radius.appRadius,
    padding: 0,
    height: 64,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleContainerCentered: {
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    marginTop: 2,
  },
  rightContent: {
    marginLeft: 12,
    minWidth: 40,
  },
  spacer: {
    width: 40,
  },
});
