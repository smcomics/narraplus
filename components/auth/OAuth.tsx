import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Platform, View } from 'react-native';
import AppleAuthButton from './AppleAuthButton';
import GoogleAuthButton from './GoogleAuthButton';

const OAuth = () => {
  const { theme } = useTheme();
  const [loading, setLoading] = React.useState(false);

  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={{ flex: 1 }}>
        <GoogleAuthButton loading={loading} setLoading={setLoading} />
      </View>

      {Platform.OS === 'ios' && (
        <View style={{ flex: 1 }}>
          <AppleAuthButton setLoading={setLoading} />
        </View>
      )}
    </View>
  );
};

export default OAuth;
