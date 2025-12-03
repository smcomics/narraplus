import { storage } from '@/firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

export interface UploadResult {
  url: string;
  path: string;
}

export const uploadImage = async (fileUri: string): Promise<UploadResult> => {
  try {
    const uniqueId = Date.now().toString();
    const imageRef = ref(storage, `post_media/${uniqueId}.jpeg`);

    const response = await fetch(fileUri);
    const blob = await response.blob();

    const metadata = {
      contentType: 'image/jpeg',
    };

    await uploadBytes(imageRef, blob, metadata);
    const imageUrl = await getDownloadURL(imageRef);

    return {
      url: imageUrl,
      path: `post_media/${uniqueId}.jpeg`,
    };
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Failed to upload image.');
  }
};

export const uploadMultipleImages = async (
  fileUris: string[]
): Promise<UploadResult[]> => {
  try {
    const uploadPromises = fileUris.map((fileUri) => uploadImage(fileUri));
    const results = await Promise.all(uploadPromises);
    return results;
  } catch (error) {
    console.error('Error uploading multiple images:', error);
    throw new Error('Failed to upload images.');
  }
};
