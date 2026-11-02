import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Building2, Camera, Pencil, User } from 'lucide-react-native';
import { colors } from '../theme';

type AvatarProps = {
  uri?: string | null;
  fallbackIcon: 'user' | 'building';
  size?: number;
  backgroundColor?: string;
  actionIcon?: 'pencil' | 'camera';
  onActionPress?: () => void;
};

export default function Avatar({
  uri,
  fallbackIcon,
  size = 110,
  backgroundColor = colors.highlight,
  actionIcon,
  onActionPress,
}: AvatarProps) {
  const FallbackIcon = fallbackIcon === 'user' ? User : Building2;
  const ActionIcon = actionIcon === 'camera' ? Camera : Pencil;
  const actionSize = 30;

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor,
          },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
          />
        ) : (
          <FallbackIcon size={size * 0.44} color={colors.navy} />
        )}
      </View>
      {actionIcon ? (
        <TouchableOpacity
          style={[styles.actionButton, { width: actionSize, height: actionSize, borderRadius: actionSize / 2 }]}
          activeOpacity={0.8}
          onPress={onActionPress}
          accessibilityLabel="Alterar foto"
        >
          <ActionIcon size={14} color={colors.white} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  actionButton: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: colors.white,
  },
});
