import { PostMedia as PostMediaType } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo, useState } from 'react';
import {
  Dimensions,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

interface PostMediaProps {
  media: PostMediaType[];
}

const PostMediaComponent: React.FC<PostMediaProps> = ({ media }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  if (media.length === 0) return null;

  const openImage = (index: number) => {
    setSelectedImage(index);
    setModalVisible(true);
  };

  return (
    <>
      <View style={styles.container}>
        {media.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => openImage(index)}
            style={styles.imageContainer}
          >
            <Image
              source={{ uri: item.uri }}
              style={styles.image}
              contentFit="cover"
              transition={300}
            />
          </TouchableOpacity>
        ))}
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>

          <Image
            source={{ uri: media[selectedImage]?.uri }}
            style={styles.fullscreenImage}
            contentFit="contain"
          />
        </View>
      </Modal>
    </>
  );
};

export const PostMedia = memo(PostMediaComponent);
PostMedia.displayName = 'PostMedia';

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 12,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  fullscreenImage: {
    width: screenWidth,
    height: '80%',
  },
});
