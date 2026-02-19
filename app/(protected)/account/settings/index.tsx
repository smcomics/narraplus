// app/(protected)/account/settings.tsx
import { BackgroundWrapper } from "@/components/layout/BackgroundWrapper";
import Back from "@/components/ui/Back";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { useBackgroundAudio } from "@/providers/BackgroundAudioProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { useToast } from "@/providers/ToastProvider";
import { DarkTheme } from "@/theme/theme";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { enabled, setEnabled, volume, setVolume } = useBackgroundAudio();

  // Local state
  const [enableNotifications, setEnableNotifications] = useState(true);

  // Password change modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleToggleMusic = (value: boolean) => {
    setEnabled(value);
    showToast(
      value ? "Background music enabled" : "Background music disabled",
      "info",
    );
  };

  const handleToggleNotifications = (value: boolean) => {
    setEnableNotifications(value);
    showToast(
      value ? "Notifications enabled" : "Notifications disabled",
      "info",
    );
  };

  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("Please fill in all fields", "error");
      return;
    }

    if (newPassword.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    setIsChangingPassword(true);

    // Simulate API call
    setTimeout(() => {
      setIsChangingPassword(false);
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password changed successfully", "success");
    }, 1500);
  };

  const SettingItem = ({
    icon,
    title,
    description,
    children,
    onPress,
    showArrow = false,
  }: {
    icon: React.ReactNode;
    title: string;
    description?: string;
    children?: React.ReactNode;
    onPress?: () => void;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <GlassCard variant="subtle" style={styles.settingCard}>
        <View style={styles.settingContent}>
          <View
            style={[
              styles.settingIcon,
              { backgroundColor: `${theme.colors.primary}20` },
            ]}
          >
            {icon}
          </View>

          <View style={styles.settingTextContainer}>
            <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
              {title}
            </Text>
            {description && (
              <Text
                style={[
                  styles.settingDescription,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {description}
              </Text>
            )}
          </View>

          <View style={styles.settingAction}>
            {children}
            {showArrow && (
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textSecondary}
              />
            )}
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  const SettingSwitch = ({
    value,
    onValueChange,
  }: {
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: theme.colors.surface, true: theme.colors.primary }}
      thumbColor={theme.colors.fillText}
      ios_backgroundColor={theme.colors.surface}
      style={{ transform: [{ scaleX: 0.7 }, { scaleY: 0.8 }] }}
    />
  );

  return (
    <BackgroundWrapper variant="withCircles">
      <View>
        <Back title="Settings" />

        <View style={[styles.section, { paddingTop: 20 }]}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
          >
            Audio & Playback
          </Text>

          <SettingItem
            icon={
              <Ionicons
                name="musical-notes"
                size={20}
                color={theme.colors.primary}
              />
            }
            title="Background Music"
            description="Play ambient music while reading"
          >
            <SettingSwitch value={enabled} onValueChange={handleToggleMusic} />
          </SettingItem>
          <SettingItem
            icon={
              <Ionicons
                name="volume-medium"
                size={20}
                color={theme.colors.primary}
              />
            }
            title="Music Volume"
            description="Adjust background music level"
          >
            <Slider
              style={{ width: 100 }}
              minimumValue={0}
              maximumValue={1}
              step={0.05}
              value={volume}
              onValueChange={setVolume}
              minimumTrackTintColor={theme.colors.primary}
              maximumTrackTintColor={theme.colors.surface}
              thumbTintColor={theme.colors.primary}
            />
          </SettingItem>

          {/* <SettingItem
            icon={
              <Ionicons name="play-skip-forward" size={20} color="#4ECDC4" />
            }
            title="Auto-play Next Episode"
            description="Automatically play next episode when current ends"
          >
            <SettingSwitch
              value={autoPlayNext}
              onValueChange={setAutoPlayNext}
            />
          </SettingItem> */}
        </View>

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
          >
            Notifications
          </Text>

          <SettingItem
            icon={<Ionicons name="notifications" size={20} color="#FF6B6B" />}
            title="Push Notifications"
            description="Receive updates about new episodes and features"
          >
            <SettingSwitch
              value={enableNotifications}
              onValueChange={handleToggleNotifications}
            />
          </SettingItem>
        </View>

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}
          >
            Account
          </Text>

          <SettingItem
            icon={<Ionicons name="key" size={20} color="#A759A2" />}
            title="Change Password"
            description="Update your account password"
            onPress={() => setShowPasswordModal(true)}
            showArrow
          />
        </View>
      </View>

      <Modal
        visible={showPasswordModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="elevated" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Change Password
              </Text>
              <TouchableOpacity
                onPress={() => setShowPasswordModal(false)}
                style={styles.modalClose}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <Input
              placeholder="Enter current password"
              placeholderTextColor={theme.colors.textTertiary}
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
              label="Current Password"
            />
            <Input
              placeholder="Enter new password"
              placeholderTextColor={theme.colors.textTertiary}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
              label="New Password"
            />
            <Input
              placeholder="Confirm new password"
              placeholderTextColor={theme.colors.textTertiary}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              label="Confirm New Password"
            />

            <View style={styles.modalButtons}>
              <Button
                title="Change Password"
                onPress={handleChangePassword}
                variant="primary"
                size="small"
                loading={isChangingPassword}
              />
              <Button
                title="Cancel"
                onPress={() => setShowPasswordModal(false)}
                variant="outline"
                size="small"
              />
            </View>
          </GlassCard>
        </View>
      </Modal>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: DarkTheme.spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: DarkTheme.padding.appPadding,
    paddingVertical: DarkTheme.spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  section: {
    marginBottom: DarkTheme.spacing.xl,
  },
  sectionTitle: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: DarkTheme.spacing.sm,
  },
  settingItem: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: DarkTheme.spacing.sm,
  },
  settingCard: {
    padding: DarkTheme.spacing.md,
  },
  settingContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: DarkTheme.spacing.md,
  },
  settingTextContainer: {
    flex: 1,
    marginRight: DarkTheme.spacing.md,
  },
  settingTitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  settingAction: {
    minWidth: 40,
    alignItems: "flex-end",
  },
  versionContainer: {
    alignItems: "center",
    paddingVertical: DarkTheme.spacing.xl,
  },
  versionText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    padding: DarkTheme.padding.appPadding,
  },
  modalContent: {
    width: "100%",
    padding: DarkTheme.padding.glass,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: DarkTheme.spacing.lg,
  },
  modalTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
  modalClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  inputContainer: {
    gap: DarkTheme.spacing.xs,
  },
  inputLabel: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.medium,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: DarkTheme.spacing.md,
    paddingVertical: DarkTheme.spacing.sm,
    borderRadius: DarkTheme.radius.appRadius,
    gap: DarkTheme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    padding: 0,
  },
  modalButtons: {
    gap: DarkTheme.spacing.md,
    marginTop: DarkTheme.spacing.md,
  },
});
