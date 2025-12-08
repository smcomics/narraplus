import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const Back = ({
  path,
  title,
  subtitle,
  showBackButton = true,
  onPress,
}: {
  path?: string;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onPress?: () => void;
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.header}>
      {showBackButton && (
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: theme.colors.primary + '80' },
          ]}
          onPress={() => {
            if (onPress) {
              onPress();
              return;
            } else if (path) {
              router.push(path as any);
            } else {
              router.back();
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.fillText} />
        </TouchableOpacity>
      )}

      <View style={styles.headerContent}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

export default Back;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  subtitle: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
});
