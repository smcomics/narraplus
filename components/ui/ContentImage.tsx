import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';

const ContentImage = ({
  uri,
  width,
  height,
}: {
  uri?: string;
  width: number;
  height: number;
}) => {
  const [error, setError] = useState(false);

  if (!uri || error) {
    return (
      <View
        style={{
          width,
          height,
          backgroundColor: '#ccc',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
        }}
      >
        <Text style={{ color: '#555' }}>No Image</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width, height, borderRadius: 8 }}
      resizeMode="cover"
      onError={() => setError(true)}
    />
  );
};

export default ContentImage;
