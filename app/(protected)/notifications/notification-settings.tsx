import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { GlassCard } from '@/components/ui/GlassCard';
import { Switch } from '@/components/ui/Switch';
import { useNotification } from '@/providers/NotificationProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function NotificationSettingsScreen() {
  const { theme } = useTheme();
  const { preferences, updatePreferences, toggleNotificationType } =
    useNotification();

  if (!preferences) return null;

  const notificationTypes = [
    {
      key: 'system' as const,
      label: 'System Notifications',
      icon: 'information-circle',
      description: 'Important updates about your account',
    },
    {
      key: 'content_update' as const,
      label: 'Content Updates',
      icon: 'refresh',
      description: 'When your followed content gets updated',
    },
    {
      key: 'new_release' as const,
      label: 'New Releases',
      icon: 'rocket',
      description: 'New content from creators you follow',
    },
    {
      key: 'subscription' as const,
      label: 'Subscription Alerts',
      icon: 'card',
      description: 'Billing and subscription updates',
    },
    {
      key: 'promotion' as const,
      label: 'Promotions',
      icon: 'gift',
      description: 'Special offers and discounts',
    },
    {
      key: 'reading_reminder' as const,
      label: 'Reading Reminders',
      icon: 'time',
      description: 'Continue reading suggestions',
    },
    {
      key: 'achievement' as const,
      label: 'Achievements',
      icon: 'trophy',
      description: 'When you unlock new achievements',
    },
  ];

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Back title="Notification Settings" />

        {/* Global Settings */}
        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Notification Channels
          </Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="mail" size={20} color={theme.colors.primary} />
              <View style={styles.settingText}>
                <Text
                  style={[styles.settingLabel, { color: theme.colors.text }]}
                >
                  Email Notifications
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Receive notifications via email
                </Text>
              </View>
            </View>
            <Switch
              value={preferences.email}
              onValueChange={(value) => updatePreferences({ email: value })}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons
                name="phone-portrait"
                size={20}
                color={theme.colors.primary}
              />
              <View style={styles.settingText}>
                <Text
                  style={[styles.settingLabel, { color: theme.colors.text }]}
                >
                  Push Notifications
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Receive push notifications on your device
                </Text>
              </View>
            </View>
            <Switch
              value={preferences.push}
              onValueChange={(value) => updatePreferences({ push: value })}
            />
          </View>
        </GlassCard>

        {/* Notification Types */}
        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Notification Types
          </Text>
          <Text
            style={[
              styles.sectionSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            Choose what type of notifications you want to receive
          </Text>

          {notificationTypes.map((type) => (
            <View key={type.key} style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Ionicons
                  name={type.icon as any}
                  size={20}
                  color={theme.colors.primary}
                />
                <View style={styles.settingText}>
                  <Text
                    style={[styles.settingLabel, { color: theme.colors.text }]}
                  >
                    {type.label}
                  </Text>
                  <Text
                    style={[
                      styles.settingDescription,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {type.description}
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.types[type.key]}
                onValueChange={() => toggleNotificationType(type.key)}
              />
            </View>
          ))}
        </GlassCard>

        {/* Quiet Hours */}
        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quiet Hours
          </Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="moon" size={20} color={theme.colors.primary} />
              <View style={styles.settingText}>
                <Text
                  style={[styles.settingLabel, { color: theme.colors.text }]}
                >
                  Enable Quiet Hours
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Mute notifications during specified hours
                </Text>
              </View>
            </View>
            <Switch
              value={preferences.quietHours.enabled}
              onValueChange={(value) =>
                updatePreferences({
                  quietHours: { ...preferences.quietHours, enabled: value },
                })
              }
            />
          </View>
        </GlassCard>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 16,
    lineHeight: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 16,
  },
});
