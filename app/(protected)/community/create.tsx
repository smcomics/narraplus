import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAuth } from '@/providers/AuthProvider';
import { useCommunity } from '@/providers/CommunityProvider';
import { useExtras } from '@/providers/ExtrasProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { PostMedia } from '@/types/community.types';
import {
  COMMUNITY_TERMS_ACCEPTED_KEY,
  COMMUNITY_TERMS_SUMMARY,
} from '@/utils/communityModeration';
import { multiImagePicker } from '@/utils/ImagePicker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Checkbox from 'expo-checkbox';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const MEDIA_STORAGE_KEY = 'user_media_library';

export default function CreatePostScreen() {
  const { theme } = useTheme();
  const { createPost } = useCommunity();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { uploadImage } = useExtras();
  const [allowInteractions, setAllowInteractions] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [content, setContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<PostMedia | null>(null);
  const [localMedia, setLocalMedia] = useState<PostMedia[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(MEDIA_STORAGE_KEY);
      if (saved) {
        setLocalMedia(JSON.parse(saved));
      }

      const termsAccepted = await AsyncStorage.getItem(
        COMMUNITY_TERMS_ACCEPTED_KEY,
      );
      setAcceptedTerms(termsAccepted === 'true');
    })();
  }, []);

  const pickImage = async () => {
    try {
      const result = await multiImagePicker();
      if (!result?.length) return;

      const newImages: PostMedia[] = result.map((asset, index) => ({
        id: Date.now().toString() + index,
        type: 'image',
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      }));

      const updated = [...newImages, ...localMedia];
      setLocalMedia(updated);
      await AsyncStorage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(updated));

      // Automatically select the latest one
      setSelectedMedia(newImages[0]);
    } catch (error) {
      console.error(error);
      showToast('Failed to pick image', 'error');
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !selectedMedia) {
      showToast('Please add content or an image', 'error');
      return;
    }

    if (!user) {
      showToast('Please login to create a post', 'error');
      return;
    }

    if (!acceptedTerms) {
      showToast('Accept community terms before posting', 'error');
      return;
    }

    setLoading(true);
    try {
      let uploadedUrl = selectedMedia?.uri;

      if (selectedMedia) {
        uploadedUrl = await uploadImage(selectedMedia);
      }

      await createPost({
        content: content.trim(),
        media: uploadedUrl ? [{ ...selectedMedia!, uri: uploadedUrl }] : [],
        allowInteractions: allowInteractions,
      });

      router.push('/(protected)/community');
    } catch (error) {
      console.log(error);
      showToast('Failed to create post', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView style={styles.container}>
        <GlassCard variant="elevated" style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Create Post
            </Text>
            <View style={styles.placeholder} />
          </View>

          {/* Content Input */}
          <TextInput
            style={[styles.input, { color: theme.colors.text }]}
            placeholder="Share your thoughts or reading experiences..."
            placeholderTextColor={theme.colors.textSecondary}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            numberOfLines={6}
          />

          {/* Selected Media Preview */}
          {selectedMedia && (
            <View style={styles.selectedMediaContainer}>
              <Image
                source={{ uri: selectedMedia.uri }}
                style={styles.selectedMediaImage}
                contentFit="cover"
              />
              <TouchableOpacity
                style={styles.removeMedia}
                onPress={() => setSelectedMedia(null)}
              >
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={theme.colors.error}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
              <Ionicons
                name="image-outline"
                size={20}
                color={theme.colors.primary}
              />
              <Text
                style={[styles.actionText, { color: theme.colors.primary }]}
              >
                Pick Image
              </Text>
            </TouchableOpacity>
            <View
              style={{ gap: 5, flexDirection: 'row', alignItems: 'center' }}
            >
              <Checkbox
                value={allowInteractions}
                color={theme.colors.primary}
                onValueChange={setAllowInteractions}
              />
              <Text
                style={[
                  styles.actionText,
                  { color: theme.colors.textSecondary },
                ]}
                onPress={() => setAllowInteractions(!allowInteractions)}
              >
                Disable Interactions
              </Text>
            </View>
          </View>

          <View style={styles.termsContainer}>
            <View style={styles.termsRow}>
              <Checkbox
                value={acceptedTerms}
                color={theme.colors.primary}
                onValueChange={async (value) => {
                  setAcceptedTerms(value);
                  await AsyncStorage.setItem(
                    COMMUNITY_TERMS_ACCEPTED_KEY,
                    value ? 'true' : 'false',
                  );
                }}
              />
              <Text
                style={[
                  styles.termsTitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                I agree to the Community Terms (EULA)
              </Text>
            </View>
            <Text
              style={[styles.termsText, { color: theme.colors.textSecondary }]}
            >
              {COMMUNITY_TERMS_SUMMARY}
            </Text>
          </View>

          {/* Submit Button */}
          <Button
            title="Post to Community"
            onPress={handleSubmit}
            loading={loading}
            disabled={(!content.trim() && !selectedMedia) || !acceptedTerms}
            size="small"
          />
        </GlassCard>
        <View style={{ marginVertical: 14 }}>
          {/* Local Library */}
          <Text
            style={{
              color: 'white',
              fontFamily: theme.typography.fonts.medium,
              marginBottom: 10,
            }}
          >
            You can pick from your recent uploads
          </Text>
          {localMedia.length > 0 && (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={localMedia}
              keyExtractor={(item) => item.id}
              style={{ marginBottom: 20 }}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => setSelectedMedia(item)}>
                  <Image
                    source={{ uri: item.uri }}
                    style={[
                      styles.libraryImage,
                      selectedMedia?.id === item.id && {
                        borderColor: theme.colors.primary,
                        borderWidth: 2,
                      },
                    ]}
                    contentFit="cover"
                  />
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { padding: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: { padding: 4 },
  title: { fontSize: 20, fontFamily: 'Fredoka_600SemiBold' },
  placeholder: { width: 32 },
  input: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 22,
    minHeight: 120,
    marginBottom: 20,
  },
  selectedMediaContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  selectedMediaImage: { width: '100%', height: 220, borderRadius: 12 },
  removeMedia: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  libraryImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    marginRight: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  actionText: { fontSize: 14, fontFamily: 'Fredoka_500Medium' },
  termsContainer: {
    marginBottom: 20,
    gap: 8,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  termsTitle: {
    fontSize: 13,
    fontFamily: 'Fredoka_500Medium',
    flex: 1,
  },
  termsText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Fredoka_400Regular',
  },
});
