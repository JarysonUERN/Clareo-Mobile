import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, typography } from '../theme';

export interface AvatarProps {
  name?: string;
  imageUri?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
}

const SIZES = {
  sm: 32,
  md: 44,
  lg: 60,
  xl: 84,
};

export function Avatar({ name = 'Usuário', imageUri, size = 'md', style }: AvatarProps) {
  const dimension = SIZES[size];
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <View
      style={[
        styles.container,
        {
          width: dimension,
          height: dimension,
          borderRadius: radius.full,
        },
        style,
      ]}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={{ width: dimension, height: dimension, borderRadius: radius.full }}
        />
      ) : (
        <Text
          style={[
            styles.initials,
            size === 'sm' && { fontSize: 12 },
            size === 'lg' && { fontSize: 20 },
            size === 'xl' && { fontSize: 28 },
          ]}
        >
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
    overflow: 'hidden',
  },
  initials: {
    ...typography.body,
    fontWeight: '700',
    color: colors.primary,
  },
});

