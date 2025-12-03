import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { AlertModal } from '@/components/ui/AlertModal';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { useAlert } from '@/hooks/useAlert';
import { useAuth } from '@/providers/AuthProvider';
import { useExtras } from '@/providers/ExtrasProvider';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { imagePicker } from '@/utils/ImagePicker';
import { Ionicons } from '@expo/vector-icons';
import { ImagePickerAsset } from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function EditProfileScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const { alertState, showAlert } = useAlert();
  const [selectedMedia, setSelectedMedia] = useState<ImagePickerAsset | null>(
    null
  );
  const { profile } = useProfile();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [profileImage, setProfileImage] = useState(profile?.photoURL || '');
  const [loading, setLoading] = useState(false);
  const { updateProfile } = useProfile();
  const { uploadImage } = useExtras();

  const pickImage = async () => {
    try {
      const asset = await imagePicker();
      if (!asset) return;

      setSelectedMedia(asset);
      setProfileImage(asset.uri);
    } catch (error) {
      console.error(error);
      showToast('Failed to pick image', 'error');
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      showToast('Please enter your name', 'error');
      return;
    }

    setLoading(true);
    try {
      let uploadedUrl = selectedMedia?.uri;

      if (selectedMedia) {
        uploadedUrl = await uploadImage(selectedMedia);
      }

      await updateProfile({
        displayName: displayName.trim(),
        photoURL: uploadedUrl,
      });

      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (displayName !== user?.displayName || profileImage !== user?.photoURL) {
      const discard = await showAlert({
        title: 'Discard Changes?',
        message:
          'Are you sure you want to discard your changes? All unsaved changes will be lost.',
        type: 'warning',
        confirmText: 'Discard',
        cancelText: 'Keep Editing',
        destructive: true,
      });

      if (discard) {
        router.back();
      }
    } else {
      router.back();
    }
  };

  return (
    <BackgroundWrapper variant="withCircles">
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Back title="Edit Profile" />

        <View style={styles.profileImageSection}>
          <GlassCard variant="elevated" style={styles.profileImageCard}>
            <View style={styles.profileImageContent}>
              <View style={styles.avatarContainer}>
                <Image
                  source={{
                    uri: profileImage || 'https://via.placeholder.com/120',
                  }}
                  style={styles.avatar}
                />

                <TouchableOpacity
                  style={[
                    styles.changePhotoButton,
                    { backgroundColor: theme.colors.primary },
                  ]}
                  onPress={pickImage}
                >
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <Text
                style={[
                  styles.imageLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Profile Picture
              </Text>

              <View style={styles.imageOptions}>
                <TouchableOpacity
                  style={[
                    styles.imageOption,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                  onPress={pickImage}
                >
                  <Ionicons name="image" size={16} color={theme.colors.text} />
                  <Text
                    style={[
                      styles.imageOptionText,
                      { color: theme.colors.text },
                    ]}
                  >
                    Choose Photo
                  </Text>
                </TouchableOpacity>

                {/* <TouchableOpacity
                  style={[
                    styles.imageOption,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                  onPress={takePhoto}
                  disabled={imageLoading}
                >
                  <Ionicons name="camera" size={16} color={theme.colors.text} />
                  <Text
                    style={[
                      styles.imageOptionText,
                      { color: theme.colors.text },
                    ]}
                  >
                    Take Photo
                  </Text>
                </TouchableOpacity> */}
              </View>
            </View>
          </GlassCard>
        </View>

        <GlassCard variant="elevated" style={styles.formCard}>
          <Input
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Enter your name"
            label="Display Name"
          />
          <Input
            value={user?.email || ''}
            label="Email"
            editable={false}
            error="Email cannot be changed"
          />

          <Button
            onPress={handleSave}
            title="Save Changes"
            variant="primary"
            size="small"
            loading={loading}
            disabled={
              loading ||
              (displayName === user?.displayName &&
                profileImage === user?.photoURL)
            }
          />

          <Button
            onPress={handleCancel}
            title="Cancel"
            variant="outline"
            size="small"
            disabled={loading}
            style={styles.cancelButton}
          />
        </GlassCard>

        <View style={styles.infoSection}>
          <Text style={[styles.infoText, { color: theme.colors.textTertiary }]}>
            Your profile information is used to personalize your experience
            across the app.
          </Text>
        </View>
      </ScrollView>

      {/* Alert Modal */}
      <AlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        onConfirm={alertState.onConfirm}
        onCancel={alertState.onCancel}
        onClose={alertState.onCancel}
        destructive={alertState.destructive}
      />
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileImageSection: {
    marginVertical: DarkTheme.gap,
  },
  profileImageCard: {
    padding: 24,
  },
  profileImageContent: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: DarkTheme.colors.surface,
  },
  avatarLoading: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: DarkTheme.colors.surfaceVariant,
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: DarkTheme.colors.background,
  },
  imageLabel: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    marginBottom: 16,
  },
  imageOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  imageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: DarkTheme.radius.button,
    gap: 8,
  },
  imageOptionText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  formCard: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  cancelButton: {
    borderRadius: DarkTheme.radius.button,
    marginTop: 14,
  },
  infoSection: {
    paddingHorizontal: 8,
    marginBottom: 40,
  },
  infoText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
});
