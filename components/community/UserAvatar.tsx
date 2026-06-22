import { useTheme } from '@/providers/ThemeProvider';
import { User } from '@/types/community.types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';

interface UserAvatarProps {
  user: User;
  size?: number;
  onPress?: () => void;
}

const UserAvatarComponent: React.FC<UserAvatarProps> = ({
  user,
  size = 40,
  onPress,
}) => {
  const { theme } = useTheme();

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container onPress={onPress} style={{ width: size, height: size }}>
      {user.avatar ? (
        <Image
          source={{ uri: user.avatar }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
          contentFit="cover"
        />
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: theme.colors.primary + '20',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.colors.primary + '40',
          }}
        >
          <Ionicons
            name="person"
            size={size * 0.5}
            color={theme.colors.primary}
          />
        </View>
      )}

      {/* Verified Badge */}
      {user.isVerified && (
        <View
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            backgroundColor: theme.colors.primary,
            borderRadius: 8,
            width: 16,
            height: 16,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 2,
            borderColor: theme.colors.surface,
          }}
        >
          <Ionicons name="checkmark" size={10} color="white" />
        </View>
      )}
    </Container>
  );
};

export const UserAvatar = memo(UserAvatarComponent);
UserAvatar.displayName = 'UserAvatar';
