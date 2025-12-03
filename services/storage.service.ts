import AsyncStorage from '@react-native-async-storage/async-storage';

const RECENT_MEDIA_KEY = 'recent_post_media';

export interface StoredMedia {
  id: string;
  uri: string;
  localUri: string;
  timestamp: number;
}

export const storeMediaLocally = async (
  media: StoredMedia[]
): Promise<void> => {
  try {
    const existingMedia = await getStoredMedia();
    const updatedMedia = [...media, ...existingMedia].slice(0, 10); // Keep only last 10 items

    await AsyncStorage.setItem(RECENT_MEDIA_KEY, JSON.stringify(updatedMedia));
  } catch (error) {
    console.error('Error storing media locally:', error);
    throw new Error('Failed to store media locally.');
  }
};

export const getStoredMedia = async (): Promise<StoredMedia[]> => {
  try {
    const stored = await AsyncStorage.getItem(RECENT_MEDIA_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting stored media:', error);
    return [];
  }
};

export const clearStoredMedia = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(RECENT_MEDIA_KEY);
  } catch (error) {
    console.error('Error clearing stored media:', error);
    throw new Error('Failed to clear stored media.');
  }
};

export const removeStoredMedia = async (mediaId: string): Promise<void> => {
  try {
    const existingMedia = await getStoredMedia();
    const updatedMedia = existingMedia.filter((media) => media.id !== mediaId);
    await AsyncStorage.setItem(RECENT_MEDIA_KEY, JSON.stringify(updatedMedia));
  } catch (error) {
    console.error('Error removing stored media:', error);
    throw new Error('Failed to remove stored media.');
  }
};
