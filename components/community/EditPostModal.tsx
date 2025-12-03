import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCommunity } from '@/providers/CommunityProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Post } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface EditPostModalProps {
  visible: boolean;
  post: Post;
  onClose: () => void;
  onSave: (content: string) => void;
}

export const EditPostModal: React.FC<EditPostModalProps> = ({
  visible,
  post,
  onClose,
  onSave,
}) => {
  const { theme } = useTheme();
  const { updatePost } = useCommunity();
  const { showToast } = useToast();
  const [content, setContent] = useState(post.content);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setContent(post.content);
    }
  }, [visible, post.content]);

  const handleSave = async () => {
    if (!content.trim()) {
      showToast('Post content cannot be empty', 'error');
      return;
    }

    if (content === post.content) {
      onClose();
      return;
    }

    setLoading(true);
    try {
      await updatePost(post.id, content);
      onSave(content);
      showToast('Post updated successfully', 'success');
      onClose();
    } catch (error) {
      showToast('Failed to update post', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (content !== post.content) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Are you sure you want to close?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: onClose },
        ]
      );
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        <GlassCard variant="elevated" style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Edit Post
            </Text>
            <View style={styles.placeholder} />
          </View>

          {/* Content Input */}
          <TextInput
            style={[styles.input, { color: theme.colors.text }]}
            placeholder="What's on your mind?"
            placeholderTextColor={theme.colors.textSecondary}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            numberOfLines={8}
          />

          {/* Media Preview */}
          {post.media && post.media.length > 0 && (
            <View style={styles.mediaContainer}>
              <Text
                style={[
                  styles.mediaTitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Media (cannot be edited)
              </Text>
              <View style={styles.mediaGrid}>
                {post.media.map((media) => (
                  <View key={media.id} style={styles.mediaItem}>
                    <Image
                      source={{ uri: media.url }}
                      style={styles.mediaImage}
                      contentFit="cover"
                    />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Character Count */}
          <Text
            style={[styles.charCount, { color: theme.colors.textSecondary }]}
          >
            {content.length}/500
          </Text>

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              title="Cancel"
              variant="outline"
              size="small"
              onPress={handleClose}
              style={styles.cancelButton}
            />
            <Button
              title={loading ? 'Saving...' : 'Save Changes'}
              onPress={handleSave}
              loading={loading}
              disabled={!content.trim() || content === post.content}
              size="small"
            />
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    padding: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
  },
  placeholder: {
    width: 28,
  },
  input: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 22,
    minHeight: 150,
    marginBottom: 16,
  },
  mediaContainer: {
    marginBottom: 16,
  },
  mediaTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 8,
  },
  mediaGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  mediaItem: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  charCount: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'right',
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
});
