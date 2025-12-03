import * as ImagePicker from 'expo-image-picker';

export const imagePicker = async () => {
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0,
  });

  if (!result.canceled) {
    return result.assets[0];
  }
};

export const multiImagePicker = async () => {
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    aspect: [4, 3],
    quality: 0.5,
    allowsMultipleSelection: true,
  });

  if (!result.canceled) {
    return result.assets;
  }
};
