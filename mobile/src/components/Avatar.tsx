import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';

interface AvatarProps {
  uri?: string | null;
  size?: number;
  isOnline?: boolean;
  showStatus?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  uri,
  size = 48,
  isOnline = false,
  showStatus = false,
}) => {
  const theme = useThemeStore((state) => state.theme);
  const defaultAvatar = require('../../assets/branding/default_user_avatar.png');

  const statusSize = Math.max(12, size * 0.25);

  return (
    <View style={{ width: size, height: size, position: 'relative' }}>
      <Image
        source={uri ? { uri } : defaultAvatar}
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: theme.colors.border,
            borderWidth: 1,
          },
        ]}
      />
      {showStatus && (
        <View
          style={[
            styles.statusDot,
            {
              width: statusSize,
              height: statusSize,
              borderRadius: statusSize / 2,
              backgroundColor: isOnline ? theme.colors.onlineStatus : theme.colors.border,
              borderColor: theme.colors.surface,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    resizeMode: 'cover',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
